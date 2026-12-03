import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

// Android WebView JS Bridge integration (blob: downloads & window.print)
if (typeof window !== 'undefined' && window.AndroidBridge) {
  window.print = () => {
    window.AndroidBridge.printPage();
  };

  const origAnchorClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (this.href && this.href.startsWith('blob:') && this.download) {
      const fileName = this.download;
      fetch(this.href)
        .then((r) => r.blob())
        .then((blob) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const dataUrl = reader.result || '';
            const base64 = dataUrl.split(',')[1] || '';
            window.AndroidBridge.saveBase64File(base64, blob.type || 'application/octet-stream', fileName);
          };
          reader.readAsDataURL(blob);
        })
        .catch(() => origAnchorClick.apply(this, arguments));
      return;
    }
    return origAnchorClick.apply(this, arguments);
  };
}

// Register PWA service worker (skip on file:// protocol used by Android WebView)
if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    const swPath = import.meta.env.DEV ? '/sw.js' : './sw.js';
    navigator.serviceWorker.register(swPath)
      .then((reg) => {
        console.log('SW Registered:', reg.scope);
        
        // If there's already a waiting worker, dispatch update event
        if (reg.waiting) {
          window.dispatchEvent(new CustomEvent('swUpdateAvailable', { detail: reg }));
        }

        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              window.dispatchEvent(new CustomEvent('swUpdateAvailable', { detail: reg }));
            }
          });
        });
      })
      .catch((err) => console.error('SW Registration Failed:', err));
  });
}
