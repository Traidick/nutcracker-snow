function drawCandyIcon(g, x, y) {
  const points = [[-8,12],[-5,6],[-1,0],[3,-6],[7,-11],[12,-12],[17,-9],[18,-4],[15,0]];
  for (const [width, color] of [[10,0x8e2635],[7,0xfff0dc]]) {
    g.lineStyle(width, color);
    g.fillStyle(color);
    for (let i = 0; i < points.length; i++) {
      const [a,b] = points[i];
      g.fillCircle(x+a,y+b,width/2);
      if (i) {
        const [c,d] = points[i-1];
        g.lineBetween(x+c,y+d,x+a,y+b);
      }
    }
  }
  g.lineStyle(7,0xe43d49);
  for (const i of [1,3,5,7]) {
    const [a,b] = points[i-1];
    const [c,d] = points[i];
    g.lineBetween(x+a,y+b,x+c,y+d);
  }
}

function drawHeart(g,x,y,filled) {
  g.fillStyle(filled ? 0xe65b69 : 0x40536a);
  g.fillCircle(x-6,y-4,7);
  g.fillCircle(x+6,y-4,7);
  g.fillTriangle(x-12,y-1,x+12,y-1,x,y+13);
  if (filled) {
    g.fillStyle(0xffb0b8);
    g.fillEllipse(x-6,y-6,7,3);
  }
}

function drawClock(g,x,y) {
  g.fillStyle(0x263b50);
  g.fillCircle(x,y,13);
  g.lineStyle(2,0xc2d8e9);
  g.strokeCircle(x,y,13);
  g.lineBetween(x,y,x,y-8);
  g.lineBetween(x,y,x+6,y+3);
  g.fillStyle(0xc2d8e9);
  g.fillCircle(x,y,2);
}

export function installIconHud(scene) {
  const { starText, healthText, timerText } = scene;
  if (!starText || !healthText || !timerText) return;

  const maxHealth = Math.max(1, scene.health ?? 3);
  const icons = scene.add.graphics().setDepth(5);
  const hearts = scene.add.graphics().setDepth(5);
  const style = { fontFamily: 'Arial', fontSize: '22px' };

  drawCandyIcon(icons, starText.x+13, starText.y+13);
  drawClock(icons, timerText.x+13, timerText.y+13);

  const candy = scene.add.text(starText.x+43,starText.y,'',{
    ...style,color:'#ffcf70'
  }).setDepth(5);
  const time = scene.add.text(timerText.x+37,timerText.y,'',{
    ...style,color:'#a9c4df'
  }).setDepth(5);

  starText.setVisible(false);
  healthText.setVisible(false);
  timerText.setVisible(false);
  let lastHealth = -1;

  const sync = () => {
    const count = String(scene.collectedStars ?? 0)+'/'+String(scene.totalStars ?? 0);
    if (candy.text !== count) candy.setText(count);
    const clock = String(timerText.text).match(/\d+:\d{2}/)?.[0] ?? '0:00';
    if (time.text !== clock) time.setText(clock);
    const health = scene.health ?? maxHealth;
    if (lastHealth !== health) {
      hearts.clear();
      for (let i=0; i<maxHealth; i++) {
        drawHeart(hearts, healthText.x+14+i*33, healthText.y+12, i<health);
      }
      lastHealth = health;
    }
  };

  sync();
  scene.events.on('postupdate',sync);
  scene.events.once('shutdown',() => scene.events.off('postupdate',sync));
}
