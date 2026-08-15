import { loadSections, getValue } from './_lib/db.js';
import { renderList } from './_lib/render.js';

export async function onRequest(context) {
  const { request, next } = context;
  const url = new URL(request.url);

  // Never transform API or admin assets
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/admin')) {
    return next();
  }

  const response = await next();

  // Only transform HTML responses
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('text/html')) {
    return response;
  }

  let sections;
  try {
    sections = await loadSections(context.env);
  } catch (e) {
    return response;
  }
  if (sections.size === 0) return response;

  // ------------------------------------------------------------------
  // 1) Text + attribute fields: HTMLRewriter (setInnerContent escapes
  //    everything, so pass raw text — never pre-escaped).
  // 2) HTML + list fields: HTMLRewriter cannot inject markup, so we do
  //    anchored string replacement using end-comment anchors
  //    (<!--/CMSHTML:key--> / <!--/CMSLIST:key-->) emitted by the build.
  // ------------------------------------------------------------------

  const rewriter = new HTMLRewriter();

  rewriter.on('[data-cms-text]', {
    element(el) {
      const key = el.getAttribute('data-cms-text');
      const value = getValue(sections, key);
      if (value === undefined || value === null) return;
      el.setInnerContent(String(value));
    },
  });

  rewriter.on('[data-cms-attr]', {
    element(el) {
      const attrName = el.getAttribute('data-cms-attr-name') || 'src';
      const key = el.getAttribute('data-cms-attr');
      const value = getValue(sections, key);
      if (value === undefined || value === null) return;
      el.setAttribute(attrName, String(value));
    },
  });

  const newHeaders = new Headers(response.headers);
  newHeaders.set('X-CMS', '1');

  const body = await response.text();

  const blockRe = /(<[a-z0-9][^>]*data-cms-(?:html|list)="([^"]+)"[^>]*>)[\s\S]*?(<!--\/CMS(?:HTML|LIST):\2-->)/gi;
  const injected = body.replace(blockRe, (full, open, key) => {
    const value = getValue(sections, key);
    if (value === undefined || value === null || value === '') return open;
    if (Array.isArray(value)) {
      const rendered = renderList(key, value);
      return rendered ? open + '\n' + rendered : open;
    }
    return open + '\n' + String(value);
  });

  return rewriter.transform(
    new Response(injected, {
      status: response.status,
      statusText: response.statusText,
      headers: newHeaders,
    })
  );
}