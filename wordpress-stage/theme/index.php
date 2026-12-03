<?php
// Staging-only theme. Original page layout and scripts are imported into each page.
if (!have_posts()) { status_header(404); echo '<!doctype html><html lang="en-AU"><title>Page not found</title><h1>Page not found</h1><a href="/">SplitsPro home</a></html>'; exit; }
the_post();
$head = get_post_meta(get_the_ID(), '_sp_imported_head', true);
$body = get_post_field('post_content', get_the_ID());
header('X-Robots-Tag: noindex, nofollow', true);
?><!doctype html><html lang="en-AU"><head>
<meta name="robots" content="noindex,nofollow">
<meta name="viewport" content="width=device-width,initial-scale=1">
<?php echo $head; ?>
<style>.sp-stage-notice{position:fixed;bottom:0;left:0;right:0;pointer-events:none;z-index:99999;background:#232323;color:#fff;font:600 12px/1.5 Arial,sans-serif;padding:7px 12px;text-align:center}.sp-stage-notice a{color:#fff}#root{min-height:100vh}.sp-wp-editorial{max-width:1100px;margin:auto;padding:32px 24px;font:16px/1.7 Arial,sans-serif;color:#222}.sp-wp-editorial h2{font-size:27px}.sp-wp-editorial a{text-decoration:underline}</style>
<script>
// Preview must not submit real leads, orders or analytics events.
document.addEventListener('submit',function(e){if(/^sizing-.*-measure$/.test(e.target.id||''))return;e.preventDefault();e.stopImmediatePropagation();alert('Preview only — no enquiry or payment was sent.');},true);
document.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;var h=a.getAttribute('href')||'';if(/(?:stripe|paypal|checkout)\./i.test(h)||/^(mailto:|tel:)/i.test(h)){e.preventDefault();alert('Preview only — no call, email or payment was sent.');}},true);
</script>
</head><body>
<div class="sp-stage-notice">WordPress staging preview · No payments or enquiries will be submitted · Not indexed by Google</div>
<?php echo $body; ?>
</body></html>
