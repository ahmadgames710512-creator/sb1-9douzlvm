# DevilSight Shopify Theme - Manual Setup Guide

## Step 1: Create Theme Folder Structure

Create a folder called `devilsight-theme` with these subfolders:
```
devilsight-theme/
├── layout/
├── templates/
├── sections/
├── snippets/
├── assets/
├── config/
└── locales/
```

## Step 2: Copy Files

Copy each file below into the corresponding folder:

### layout/theme.liquid
```liquid
<!doctype html>
<html class="no-js" lang="{{ request.locale.iso_code }}">
  <head>
    <meta charset="utf-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <meta name="theme-color" content="#FF006E">
    <link rel="canonical" href="{{ canonical_url }}">
    <link rel="preconnect" href="https://cdn.shopify.com" crossorigin>
    <link rel="preconnect" href="https://fonts.googleapis.com" crossorigin>
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>

    {%- if settings.favicon != blank -%}
      <link rel="icon" type="image/png" href="{{ settings.favicon | img_url: '32x32' }}">
    {%- endif -%}

    <title>
      {{ page_title }}
      {%- if current_tags %} &ndash; tagged "{{ current_tags | join: ', ' }}"{% endif -%}
      {%- if current_page != 1 %} &ndash; Page {{ current_page }}{% endif -%}
      {%- unless page_title contains shop.name %} &ndash; {{ shop.name }}{% endunless -%}
    </title>

    {% if page_description %}
      <meta name="description" content="{{ page_description | escape }}">
    {% endif %}

    {% render 'meta-tags' %}

    <script src="{{ 'global.js' | asset_url }}" defer="defer"></script>
    {{ content_for_header }}

    {% style %}
      :root {
        --color-primary: #FF006E;
        --color-secondary: #8338EC;
        --color-accent: #3A86FF;
        --color-background: #0D0D0D;
        --color-background-secondary: #1A1A1A;
        --color-text: #FFFFFF;
        --color-text-secondary: #CCCCCC;
        --color-border: #333333;
      }

      * {
        box-sizing: border-box;
      }

      body {
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        background: linear-gradient(135deg, var(--color-background) 0%, #1A0A2E 50%, var(--color-background) 100%);
        color: var(--color-text);
        margin: 0;
        padding: 0;
        line-height: 1.6;
      }
    {% endstyle %}

    {{ 'base.css' | asset_url | stylesheet_tag }}
    {{ 'theme.css' | asset_url | stylesheet_tag }}

    <script>document.documentElement.className = document.documentElement.className.replace('no-js', 'js');</script>
  </head>

  <body>
    <a class="skip-to-content-link" href="#MainContent">
      Skip to content
    </a>

    {% section 'header' %}

    <main id="MainContent" role="main">
      {{ content_for_layout }}
    </main>

    {% section 'footer' %}

    <script>
      window.shopUrl = '{{ request.origin }}';
      window.routes = {
        cart_add_url: '{{ routes.cart_add_url }}',
        cart_change_url: '{{ routes.cart_change_url }}',
        cart_update_url: '{{ routes.cart_update_url }}'
      };

      window.cartStrings = {
        error: 'There was an error while updating your cart. Please try again.',
        quantityError: 'You can only add [quantity] of this item to your cart.'
      }

      window.variantStrings = {
        addToCart: 'Add to cart',
        soldOut: 'Sold out',
        unavailable: 'Unavailable'
      }
    </script>
  </body>
</html>
```

## Step 3: Create ZIP File

1. Select all files in the `devilsight-theme` folder
2. Right-click and choose "Compress" or "Add to ZIP"
3. Name it `devilsight-theme.zip`

## Step 4: Upload to Shopify

1. Go to Shopify Admin → Online Store → Themes
2. Click "Upload theme"
3. Select your `devilsight-theme.zip` file
4. Click "Upload"

Your theme is now ready to customize and publish!