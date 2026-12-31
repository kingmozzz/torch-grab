// Centralised Torch Grab Client Brand Configuration (Single Source of Truth)
(function (global) {
  'use strict';
  global.TORCH_GRAB_BRAND = Object.freeze({
    name: 'Torch Grab',
    email: 'torchgrabservice@gmail.com',
    operatingLocations: Object.freeze(['United Kingdom', 'Kenya']),
    tagline: 'Igniting African Solutions Through Technology.',
    symbolUrl: '/assets/images/torch-grab-symbol.png',
    faviconUrl: '/assets/images/torch-grab-favicon.png',
    colors: Object.freeze({
      navy: '#10243A',
      navyDeep: '#07172B',
      teal: '#128F88',
      tealDark: '#0D756F',
      gold: '#E5A93B'
    })
  });
})(typeof window !== 'undefined' ? window : globalThis);
