export type GlitchType = 'shake' | 'distort' | 'invert' | 'static' | 'text-repeat';

export function triggerGlitch(type: GlitchType, duration: number = 2000): void {
  const body = document.body;
  
  switch (type) {
    case 'shake':
      body.classList.add('glitch-shake');
      setTimeout(() => body.classList.remove('glitch-shake'), duration);
      break;
      
    case 'distort':
      body.classList.add('glitch-distort');
      setTimeout(() => body.classList.remove('glitch-distort'), duration);
      break;
      
    case 'invert':
      body.classList.add('glitch-invert');
      setTimeout(() => body.classList.remove('glitch-invert'), duration);
      break;
      
    case 'static':
      const staticOverlay = document.createElement('div');
      staticOverlay.className = 'glitch-static-overlay';
      document.body.appendChild(staticOverlay);
      setTimeout(() => staticOverlay.remove(), duration);
      break;
      
    case 'text-repeat':
      const repeatOverlay = document.createElement('div');
      repeatOverlay.className = 'glitch-text-repeat';
      repeatOverlay.textContent = 'YOU ARE STILL WORKING '.repeat(50);
      document.body.appendChild(repeatOverlay);
      setTimeout(() => repeatOverlay.remove(), duration);
      break;
  }
}

export function freezeScroll(duration: number = 2000): void {
  document.body.style.overflow = 'hidden';
  setTimeout(() => {
    document.body.style.overflow = 'auto';
  }, duration);
}

export function delayCursor(duration: number = 3000): void {
  const style = document.createElement('style');
  style.id = 'cursor-delay-style';
  style.textContent = `
    * {
      cursor: wait !important;
      pointer-events: none !important;
    }
  `;
  document.head.appendChild(style);
  
  setTimeout(() => {
    const element = document.getElementById('cursor-delay-style');
    if (element) element.remove();
  }, duration);
}
