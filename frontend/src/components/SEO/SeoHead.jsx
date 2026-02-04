// src/components/SEO/SeoHead.jsx
import React from 'react';
import { Helmet } from 'react-helmet';

const SeoHead = ({ 
  title = "SolarTechPro - Professional Solar Energy Solutions in Pakistan",
  description = "Leading solar energy company in Pakistan. Professional solar installation, maintenance, and consultation services for homes and businesses. Save up to 90% on electricity bills.",
  keywords = "solar energy pakistan, solar panels islamabad, solar installation, solar company pakistan, solar solutions, renewable energy pakistan",
  canonical = "",
  ogImage = "/images/og-image.jpg"
}) => {
  const siteUrl = "https://solartechpro.com";
  const fullCanonical = canonical ? `${siteUrl}${canonical}` : siteUrl;
  const fullOgImage = `${siteUrl}${ogImage}`;

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <link rel="canonical" href={fullCanonical} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={fullCanonical} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={fullOgImage} />
      <meta property="og:site_name" content="SolarTechPro" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={fullCanonical} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={fullOgImage} />

      {/* Additional SEO Tags */}
      <meta name="robots" content="index, follow" />
      <meta name="author" content="SolarTechPro" />
      
      {/* Structured Data */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          "name": "SolarTechPro",
          "url": "https://solartechpro.com",
          "description": "Professional solar energy solutions provider in Pakistan",
          "address": {
            "@type": "PostalAddress",
            "streetAddress": "Opposite Haji Gul Plaza",
            "addressLocality": "Mardan",
            "addressRegion": "KPK",
            "addressCountry": "PK"
          },
          "contactPoint": {
            "@type": "ContactPoint",
            "telephone": "+92-1233218777",
            "contactType": "customer service",
            "areaServed": "PK"
          }
        })}
      </script>
    </Helmet>
  );
};

export default SeoHead;