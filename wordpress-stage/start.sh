#!/bin/sh
set -eu
cd /var/www/html
if [ ! -f wp-includes/version.php ]; then
  cp -a /usr/src/wordpress/. .
fi
cp -a /usr/src/wordpress/wp-content/plugins/sqlite-database-integration wp-content/plugins/
cp -a /usr/src/wordpress/wp-content/themes/splitspro-preview wp-content/themes/
cp wp-content/plugins/sqlite-database-integration/db.copy wp-content/db.php
# Keep original assets at their existing paths but route all HTML pages through WordPress.
(cd /opt/splitspro/build && tar --exclude='*.html' --exclude='CNAME' --exclude='robots.txt' --exclude='*.map' -cf - .) | tar -xf -
printf 'User-agent: *\nDisallow: /\n' > robots.txt
if [ ! -f wp-config.php ]; then
  wp config create --allow-root --dbname=splitspro_stage --dbuser=unused --dbpass=unused --dbhost=localhost --skip-check --force
  wp config set WP_ENVIRONMENT_TYPE staging --allow-root
  wp config set DISALLOW_FILE_EDIT true --raw --allow-root
  wp config set FORCE_SSL_ADMIN true --raw --allow-root
  wp config set WP_HOME "${RENDER_EXTERNAL_URL:-https://splitspro-wordpress-preview.onrender.com}" --allow-root
  wp config set WP_SITEURL "${RENDER_EXTERNAL_URL:-https://splitspro-wordpress-preview.onrender.com}" --allow-root
  # Trust the TLS-terminating Render proxy only for WordPress HTTPS detection.
  wp config set WP_DEBUG false --raw --allow-root
  sed -i "/require_once ABSPATH .*wp-settings.php/i if (isset(\$_SERVER['HTTP_X_FORWARDED_PROTO']) \&\& \$_SERVER['HTTP_X_FORWARDED_PROTO'] === 'https') { \$_SERVER['HTTPS'] = 'on'; }" wp-config.php
fi
if ! wp core is-installed --allow-root; then
  PASS=${WP_PREVIEW_ADMIN_PASSWORD:-$(openssl rand -hex 32)}
  wp core install --allow-root --url="${RENDER_EXTERNAL_URL:-https://splitspro-wordpress-preview.onrender.com}" --title='SplitsPro — WordPress staging' --admin_user=sp-preview-admin --admin_password="$PASS" --admin_email=info@splitspro.com.au --skip-email
  wp option update blog_public 0 --allow-root
  wp theme activate splitspro-preview --allow-root
  wp rewrite structure '/%postname%/' --hard --allow-root
  wp eval-file /opt/splitspro/import.php --allow-root
fi
cat > .htaccess <<'HTACCESS'
<IfModule mod_headers.c>
# Static assets have stable names or content hashes. Never cache admin or HTML.
<FilesMatch "\.(?:woff2?|webp|avif|png|jpe?g|gif|svg|ico)$">
Header set Cache-Control "public, max-age=604800"
</FilesMatch>
<FilesMatch "\.[0-9a-f]{8,}\.(?:js|css|woff2?|webp|png)$">
Header set Cache-Control "public, max-age=31536000, immutable"
</FilesMatch>
<FilesMatch "\.(?:js|css)$">
Header set Cache-Control "public, max-age=86400"
</FilesMatch>
Header always set X-Robots-Tag "noindex, nofollow"
Header always set Strict-Transport-Security "max-age=31536000"
Header always set Referrer-Policy "no-referrer"
Header always set Content-Security-Policy "connect-src 'self'; form-action 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; object-src 'none'; frame-ancestors 'self'"
</IfModule>
<IfModule mod_deflate.c>
AddOutputFilterByType DEFLATE text/html text/css text/plain application/javascript application/json image/svg+xml
</IfModule>
<IfModule mod_brotli.c>
AddOutputFilterByType BROTLI_COMPRESS text/html text/css text/plain application/javascript application/json image/svg+xml
</IfModule>
<IfModule mod_rewrite.c>
RewriteEngine On
RewriteBase /
RewriteRule ^index\.php$ - [L]
RewriteCond %{REQUEST_URI} !^/wp-admin(?:/|$)
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule . /index.php [L]
</IfModule>
HTACCESS
chown -R www-data:www-data /var/www/html
exec apache2-foreground
