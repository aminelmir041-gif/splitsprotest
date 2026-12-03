FROM node:22-bookworm AS frontend
WORKDIR /src
COPY . .
RUN npm install --legacy-peer-deps --no-audit --no-fund && npm install --no-save --legacy-peer-deps ajv@8.17.1 ajv-keywords@5.1.0 esbuild@0.25.12
RUN CI=false PUBLIC_URL=/ npm run build
RUN mkdir -p build/workmanship && cp workmanship/splitspro-installation-certificate.png build/workmanship/ && cp -R workmanship/photo-gallery build/workmanship/photo-gallery && cp -R aircon-quote-guide build/aircon-quote-guide && cp -R aircon-installation-guide build/aircon-installation-guide && cp build/index.html build/404.html && mkdir -p build/aircon-deals build/ducted build/split-systems/rinnai-local-offer build/deals && cp build/index.html build/aircon-deals/index.html && cp build/index.html build/ducted/index.html && cp build/index.html build/split-systems/rinnai-local-offer/index.html && cp build/index.html build/deals/index.html && node scripts/publish-search-routes.cjs
RUN NODE_ENV=production node wordpress-stage/prerender.cjs && node wordpress-stage/prepare.cjs
FROM wordpress:php8.3-apache
RUN apt-get update && apt-get install -y --no-install-recommends curl unzip libsqlite3-dev && docker-php-ext-install pdo_sqlite && rm -rf /var/lib/apt/lists/* && a2enmod rewrite headers expires deflate brotli
RUN curl -fsSL https://raw.githubusercontent.com/wp-cli/builds/gh-pages/phar/wp-cli.phar -o /usr/local/bin/wp && chmod +x /usr/local/bin/wp
RUN curl -fsSL https://downloads.wordpress.org/plugin/sqlite-database-integration.latest-stable.zip -o /tmp/sqlite.zip && unzip -q /tmp/sqlite.zip -d /usr/src/wordpress/wp-content/plugins && rm /tmp/sqlite.zip
COPY --from=frontend /src/build /opt/splitspro/build
COPY --from=frontend /src/wordpress-stage/pages.json /opt/splitspro/pages.json
COPY wordpress-stage/theme /usr/src/wordpress/wp-content/themes/splitspro-preview
COPY wordpress-stage/import.php /opt/splitspro/import.php
COPY wordpress-stage/start.sh /usr/local/bin/start-splitspro
RUN chmod +x /usr/local/bin/start-splitspro && printf 'ServerName localhost\n' >> /etc/apache2/apache2.conf
EXPOSE 80
ENTRYPOINT ["/usr/local/bin/start-splitspro"]
