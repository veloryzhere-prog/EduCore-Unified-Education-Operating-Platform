# Dedicated Moodle runtime; NOT the EduCore Cloudflare build.
FROM composer:2 AS composer_bin
FROM php:8.4-apache-bookworm
ARG MOODLE_REF=v5.3.2
RUN apt-get update && apt-get install -y --no-install-recommends \
    git ca-certificates unzip libcurl4-openssl-dev libfreetype6-dev libjpeg62-turbo-dev libpng-dev \
    libicu-dev libonig-dev libpq-dev libxml2-dev libzip-dev \
 && docker-php-ext-configure gd --with-freetype --with-jpeg \
 && docker-php-ext-install -j"$(nproc)" gd intl mbstring pgsql pdo_pgsql zip soap opcache exif \
 && rm -rf /var/lib/apt/lists/*
COPY --from=composer_bin /usr/bin/composer /usr/local/bin/composer
RUN git clone --depth 1 --branch "$MOODLE_REF" https://github.com/moodle/moodle.git /opt/moodle \
 && cd /opt/moodle \
 && test -f public/version.php \
 && grep -q 'MATURITY_STABLE' public/version.php \
 && COMPOSER_ALLOW_SUPERUSER=1 composer install --no-dev --prefer-dist --no-interaction --no-progress --no-scripts \
 && composer check-platform-reqs --no-dev \
 && test -f vendor/autoload.php \
 && git rev-parse HEAD > /opt/moodle-source-commit \
 && rm -rf .git
COPY config.php /opt/moodle/config.php
COPY moodle.ini /usr/local/etc/php/conf.d/educore-moodle.ini
COPY moodle.conf /etc/apache2/sites-available/moodle.conf
RUN a2enmod rewrite headers && a2dissite 000-default && a2ensite moodle \
 && mkdir -p /var/moodledata && chown www-data:www-data /var/moodledata \
 && chmod 0770 /var/moodledata \
 && chown -R root:root /opt/moodle \
 && chmod -R a+rX /opt/moodle
WORKDIR /opt/moodle
COPY railway-start.sh /usr/local/bin/railway-start
RUN chmod 0755 /usr/local/bin/railway-start
EXPOSE 80
CMD ["/usr/local/bin/railway-start"]
