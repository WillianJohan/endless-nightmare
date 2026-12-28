import { desenho } from '../registro.js';

// o brilho do que acende, desenhado por cima
desenho('luz_olho', (g) => {
  g.fillStyle = '#ffcf3d';
  g.beginPath();
  g.ellipse(0, 0, 13, 10, 0, 0, 7);
  g.fill();
  g.fillStyle = '#150f1d';
  g.beginPath();
  g.ellipse(2, 0, 3.6, 9, 0, 0, 7);
  g.fill();
}, { contorno: 0 });
