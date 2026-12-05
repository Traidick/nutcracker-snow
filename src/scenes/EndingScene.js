import Phaser from 'phaser';
import { drawKing, drawPlayer } from '../systems/BossArt.js';
import { drawSoldierMouse } from '../systems/MouseArt.js';
import { bt } from '../systems/boss.js';
import { t, getLanguage } from '../systems/lang.js';

const clamp = (v, min, max) =>
  Math.max(min, Math.min(max, v));

const lerp = (a, b, p) =>
  a + (b - a) * clamp(p, 0, 1);

const PARTY_START = 4900;
const VICTORY_END = 10000;

const TEXT = {
  ru: {
    rescue: 'Последняя клетка',
    rescueInfo: 'Ещё немного — и игрушки будут свободны.',
    victory: 'Рождество спасено!',
    victoryInfo: 'В замок вернулись свет и радость.',
    thanks: 'Спасибо тебе, Щелкунчик!',
    defeat: 'Пленённый Щелкунчик',
    defeatInfo: 'Но рождественская сказка ещё не окончена.',
    retreat: 'Торжество Мышиного короля',
    retreatInfo: 'Щелкунчику предстоит ещё одно испытание.',
  },
  en: {
    rescue: 'The last cage',
    rescueInfo: 'The toys will soon be free.',
    victory: 'Christmas is saved!',
    victoryInfo: 'Light and joy have returned to the castle.',
    thanks: 'Thank you, Nutcracker!',
    defeat: 'The King’s prisoner',
    defeatInfo: 'But the Christmas tale is not over yet.',
    retreat: 'The Mouse King’s triumph',
    retreatInfo: 'One more trial awaits the Nutcracker.',
  },
  kk: {
    rescue: 'Соңғы тор',
    rescueInfo: 'Ойыншықтар жақында бостандыққа шығады.',
    victory: 'Рождество құтқарылды!',
    victoryInfo: 'Қамалға жарық пен қуаныш оралды.',
    thanks: 'Рақмет саған, Щелкунчик!',
    defeat: 'Патшаның тұтқынында',
    defeatInfo: 'Бірақ рождестволық ертегі әлі аяқталған жоқ.',
    retreat: 'Тышқан патшасының жеңісі',
    retreatInfo: 'Щелкунчикті тағы бір сынақ күтіп тұр.',
  },
};

function palette(won) {
  return won ? {
    outer: 0x80633c,
    edge: 0xc9ae72,
    light: 0xf0d99c,
    panel: 0x152d43,
    inner: 0x27465e,
    title: '#fff0cb',
    secondary: '#c7dce9',
    wall: 0x344d63,
    brick: 0x415c72,
    floor: 0xa7bdcc,
    hover: 0x345773,
  } : {
    outer: 0x663740,
    edge: 0xbc777b,
    light: 0xe1ad9d,
    panel: 0x272436,
    inner: 0x49313f,
    title: '#f2d8ce',
    secondary: '#c6c1d0',
    wall: 0x303b50,
    brick: 0x3c475b,
    floor: 0x8496ac,
    hover: 0x62404a,
  };
}

function rect(g, x, y, w, h, color, alpha = 1) {
  g.fillStyle(color, alpha);
  g.fillRect(x, y, w, h);
}

function poly(g, points, color) {
  g.fillStyle(color);

  g.fillPoints(
    points.map(([x, y]) => ({ x, y })),
    true
  );
}

function diamond(g, x, y, size, color) {
  poly(g, [
    [x, y-size],
    [x+size, y],
    [x, y+size],
    [x-size, y],
  ], color);
}

// Декоративные таблички.
function plaque(g, x, y, w, h, p, active = false) {
  const cut = Math.min(18, h*0.3);

  const points = inset => [
    [x+cut+inset, y+inset],
    [x+w-cut-inset, y+inset],
    [x+w-inset, y+h/2],
    [x+w-cut-inset, y+h-inset],
    [x+cut+inset, y+h-inset],
    [x+inset, y+h/2],
  ];

  poly(g, points(0), p.outer);
  poly(g, points(3), p.edge);
  poly(g, points(5), active ? p.hover : p.panel);
  poly(g, points(8), active ? p.hover : p.inner);
  poly(g, points(10), active ? p.hover : p.panel);

  diamond(g, x+cut+4, y+h/2, 5, p.light);
  diamond(g, x+w-cut-4, y+h/2, 5, p.light);
}

function arch(g, x, spring, radius, bottom, color) {
  const pts = [[x-radius, bottom]];

  for (let i=0; i<=24; i++) {
    const a = Math.PI + Math.PI*i/24;

    pts.push([
      x+Math.cos(a)*radius,
      spring+Math.sin(a)*radius
    ]);
  }

  pts.push([x+radius, bottom]);

  poly(g, pts, color);
}

const COLORS = [
  0xd64b50,
  0xe5b75e,
  0x70b495,
  0x8c80c4,
  0x64b6d8
];

// Падающие сладости.
function drawSweet(g, p) {
  const c = Math.cos(p.angle);
  const s = Math.sin(p.angle);

  const point = (x, y) => ({
    x: p.x+(x*c-y*s)*p.size,
    y: p.y+(x*s+y*c)*p.size,
  });

  const shape = (points, color) => {
    g.fillStyle(color, p.alpha);

    g.fillPoints(
      points.map(([x,y]) => point(x,y)),
      true
    );
  };

  const line = (a,b,d,e,color,width) => {
    const A = point(a,b);
    const B = point(d,e);

    g.lineStyle(width*p.size,color,p.alpha);
    g.lineBetween(A.x,A.y,B.x,B.y);
  };

  const dot = (x,y,r,color) => {
    const a = point(x,y);

    g.fillStyle(color,p.alpha);
    g.fillCircle(a.x,a.y,r*p.size);
  };

  if (p.kind === 0) {
    const path = [
      [0,12],[0,8],[0,4],[0,0],
      [0,-4],[-2,-8],[-6,-9],
      [-10,-7],[-11,-3]
    ];

    for (let i=1;i<path.length;i++) {
      line(
        ...path[i-1],
        ...path[i],
        0x872d35,6
      );
    }

    for (let i=1;i<path.length;i++) {
      line(
        ...path[i-1],
        ...path[i],
        i%2 ? 0xfff1d9 : 0xd63540,
        4
      );
    }

  } else if (p.kind === 1) {
    shape([[-6,0],[-14,-6],[-14,6]],p.color);
    shape([[6,0],[14,-6],[14,6]],p.color);

    dot(0,0,8,0x713c4b);
    dot(0,0,6.5,p.color);
    dot(-2,-2,2,0xfff2d8);

  } else if (p.kind === 2) {
    line(0,2,0,15,0xffefd6,3);

    dot(0,-4,9,0x663f50);
    dot(0,-4,7.5,p.color);
    dot(0,-4,4,0xffe8c5);
    dot(0,-4,2,p.color);

  } else {
    shape([
      [-9,-12],[9,-12],
      [9,12],[-9,12]
    ],0x59392f);

    for (const x of [-7,1]) {
      for (const y of [-10,-2,6]) {
        shape([
          [x,y],
          [x+6,y],
          [x+6,y+6],
          [x,y+6]
        ],0xa46b47);
      }
    }
  }
}

// Аплодисменты и тихий плач короля.
function makePartySound(scene, crying = false) {
  const manager = scene.sound;
  const ctx = manager?.context;

  if (
    !ctx ||
    ctx.state !== 'running' ||
    manager.mute ||
    manager.locked
  ) return null;

  const rate = 22050;
  const duration = crying ? 4.4 : 4.9;

  const buffer = ctx.createBuffer(
    1,
    Math.ceil(rate*duration),
    rate
  );

  const data = buffer.getChannelData(0);

  if (crying) {
    let phase = 0;

    for (let i=0;i<data.length;i++) {
      const t = i/rate;
      const u = t%0.73;

      const envelope = u<0.35
        ? Math.sin(Math.PI*u/0.35)**2
        : 0;

      phase += 2*Math.PI*(
        370-180*u+25*Math.sin(t*42)
      )/rate;

      data[i] = envelope*(
        Math.sin(phase)+
        0.22*Math.sin(phase*2)
      )*0.6;
    }

  } else {
    for (
      let t=0;
      t<duration-0.13;
      t+=0.025+Math.random()*0.055
    ) {
      const offset = Math.floor(t*rate);
      let prev = 0;

      for (
        let j=0;
        j<Math.floor(rate*0.11) &&
        offset+j<data.length;
        j++
      ) {
        const u = j/rate;
        const noise = Math.random()*2-1;
        const sharp = noise-0.68*prev;

        prev = noise;

        data[offset+j] += sharp *
          Math.min(1,u/0.002) *
          Math.exp(-u*48)*0.18;
      }
    }
  }

  for (let i=0;i<data.length;i++) {
    data[i] = clamp(data[i],-1,1) *
      Math.min(
        1,
        (data.length-i)/(rate*0.35)
      );
  }

  const source = ctx.createBufferSource();
  const gain = ctx.createGain();

  const output =
    manager.masterMuteNode ??
    manager.masterVolumeNode ??
    ctx.destination;

  const volume = output === ctx.destination
    ? (manager.volume??1)
    : 1;

  gain.gain.value =
    (crying ? 0.018 : 0.48)*volume;

  source.buffer = buffer;
  source.connect(gain);
  gain.connect(output);

  source.onended = () => {
    source.disconnect();
    gain.disconnect();
  };

  source.start();

  return source;
}

export default class EndingScene extends Phaser.Scene {
  constructor() {
    super('EndingScene');
  }

  init(data = {}) {
    this.won = data.won ?? false;
    this.checkpoint = data.checkpoint;
    this.result = data.result;
  }

  create() {
    this.elapsed = 0;
    this.endingFinished = false;

    this.partyStarted = false;
    this.sweets = [];
    this.partySounds = [];

    this.colors = palette(this.won);
    this.words = TEXT[getLanguage()] ?? TEXT.ru;
    this.headerState = null;

    this.cameras.main.fadeIn(450);

    this.createCastle();

    this.fallenKing = this.add.graphics()
      .setDepth(1.9);

    this.actors = this.add.graphics()
      .setDepth(2);

    this.fallenHero = this.add.graphics()
      .setDepth(2.1);

    const p = this.colors;

    // Новое оформление заголовка.
    const header = this.add.graphics()
      .setDepth(2.8);

    plaque(header,215,20,850,121,p);

    

    this.title = this.add.text(
      640, 63,'',
      {
        fontFamily:'Georgia, Times New Roman, serif',
        fontSize:'38px',
        fontStyle:'bold',
        color:p.title,
      }
    ).setOrigin(0.5).setDepth(3.3);

    this.subtitle = this.add.text(
      640, 105,'',
      {
        fontFamily:'Arial',
        fontSize:'19px',
        color:p.secondary,
      }
    ).setOrigin(0.5).setDepth(3.3);

    this.setHeader(false);

    if (this.won) {
      this.partyGraphics = this.add.graphics()
        .setDepth(2.5);

      this.partyPlaque = this.add.graphics()
        .setDepth(3);

      plaque(
        this.partyPlaque,
        360,162,560,48,p
      );

      this.partyPlaque.setVisible(false);

      this.partyText = this.add.text(
        640,186,this.words.thanks,
        {
          fontFamily:'Georgia',
          fontSize:'23px',
          fontStyle:'bold',
          color:p.title,
        }
      ).setOrigin(0.5)
        .setDepth(3.4)
        .setVisible(false);

      this.events.once('shutdown',()=>{
        for (const sound of this.partySounds) {
          try {
            sound.stop();
          } catch {}
        }

        this.partySounds = [];
      });

      this.fallenKing.setPosition(345,500);
      this.fallenKing.setRotation(-Math.PI/2);

      drawKing(
        this.fallenKing,
        0,0,0,
        false,false
      );
    }
  }

  // Новый зал замка.
  createCastle() {
    const p = this.colors;

    this.cameras.main.setBackgroundColor(
      this.won ? '#101e30' : '#171c29'
    );

    const g = this.add.graphics().setDepth(0);

    // Внешняя рамка.
    g.lineStyle(1,p.outer);
    g.strokeRect(18,12,1244,696);

    const corners = [
      [18,12,1,1],
      [1262,12,-1,1],
      [18,708,1,-1],
      [1262,708,-1,-1]
    ];

    for (const [x,y,dx,dy] of corners) {
      poly(g,[
        [x,y],
        [x+dx*25,y],
        [x,y+dy*25]
      ],p.edge);
    }

    rect(g,84,150,1112,450,p.outer);
    rect(g,90,156,1100,438,p.wall);

    // Каменная кладка.
    for (let r=0;r<5;r++) {
      const y = 156+r*59;

      for (let c=0;c<12;c++) {
        const start = 90+c*100-(r%2)*50;
        const x = Math.max(90,start);
        const end = Math.min(1190,start+100);

        if (end<=x) continue;

        rect(
          g,x+1,y+1,
          end-x-2,57,
          (c+r)%3===0 ? p.brick : p.wall
        );

        rect(
          g,x+1,y+1,
          end-x-2,2,
          0xa7bfd0,0.09
        );
      }
    }

    // Большие арочные окна.
    for (const x of [330,640,950]) {
      arch(g,x,267,46,400,0x1b2c3d);

      arch(
        g,x,267,39,394,
        this.won ? 0x57768e : 0x3a4761
      );

      // Луна.
      g.fillStyle(
        this.won ? 0xe7d9aa : 0xb5bacc,
        0.85
      );

      g.fillCircle(x+12,247,13);

      // Заснеженные горы.
      poly(g,[
        [x-38,365],
        [x-10,299],
        [x+17,365]
      ],0x9fb5c5);

      poly(g,[
        [x-10,365],
        [x+19,312],
        [x+38,365]
      ],0xdce8ef);

      rect(
        g,x-38,369,
        76,25,0xc1d0dc
      );

      // Оконные рамы.
      rect(g,x-2,228,4,166,0x24394e);
      rect(g,x-39,310,78,4,0x24394e);
      rect(g,x-49,394,98,7,p.edge);
    }

    // Вход в зал.
    arch(g,170,310,56,443,0x1b2737);
    arch(g,170,310,45,443,0x101e30);

    // Колонны.
    for (const x of [103,480,800,1177]) {
      rect(g,x-8,156,16,294,0x25394b);
      rect(g,x-5,160,4,282,0x667f91);
      rect(g,x-13,156,26,8,p.edge);
      rect(g,x-13,439,26,11,p.edge);
    }

    // Светильники.
    for (const x of [410,720,1080]) {
      g.fillStyle(p.light,0.07);
      g.fillCircle(x,265,38);

      rect(g,x-4,269,8,22,p.outer);

      g.fillStyle(p.light);
      g.fillCircle(x,265,6);
    }

    // Каменный пол.
    for (let r=0;r<3;r++) {
      for (let c=0;c<11;c++) {
        rect(
          g,
          90+c*100,
          450+r*48,
          100,48,
          p.floor,
          (r+c)%2 ? 0.9 : 1
        );

        g.lineStyle(1,0x334e63,0.2);

        g.strokeRect(
          90+c*100,
          450+r*48,
          100,48
        );
      }
    }

    rect(g,90,447,1100,4,p.edge);
    rect(g,84,594,1112,6,p.outer);
  }

  setHeader(finished) {
    if (this.headerState === finished) return;

    this.headerState = finished;

    const w = this.words;

    this.title.setText(
      this.won
        ? (finished ? w.victory : w.rescue)
        : (finished ? w.defeat : w.retreat)
    );

    this.subtitle.setText(
      this.won
        ? (finished ? w.victoryInfo : w.rescueInfo)
        : (finished ? w.defeatInfo : w.retreatInfo)
    );
  }

  drawCage(g,open) {
    const x = 930;
    const y = 265;

    g.lineStyle(7,0x9da9b3);
    g.strokeRect(x,y,210,245);

    if (!open) {
      for (let i=1;i<7;i++) {
        const bx = x+i*30;

        g.lineBetween(
          bx,y,
          bx,y+245
        );
      }

      g.fillStyle(0xc9ae72);

      g.fillRoundedRect(
        x+92,y+115,
        26,30,3
      );

      g.fillStyle(0x25394f);
      g.fillCircle(x+105,y+126,4);

    } else {
      g.lineStyle(5,0x9da9b3);

      g.strokeRect(
        x-75,y+8,
        65,230
      );

      for (let i=1;i<=2;i++) {
        const bx = x-75+i*22;

        g.lineBetween(
          bx,y+8,
          bx,y+238
        );
      }
    }
  }

  drawToy(g,x,y,type,walk=0) {
    const ink = 0x243344;
    const gold = 0xc9ae72;
    const skin = 0xe9dab3;

    const step = Math.sin(walk)*3;

    const cheer =
      this.won && this.elapsed>=PARTY_START;

    const armY = cheer
      ? -18-Math.sin(walk)*3
      : 6;

    const rect = (a,b,w,h,color) => {
      g.fillStyle(color);
      g.fillRect(x+a,y+b,w,h);
    };

    const oval = (a,b,w,h,color) => {
      g.fillStyle(color);
      g.fillEllipse(x+a,y+b,w,h);
    };

    const circle = (a,b,r,color) => {
      g.fillStyle(color);
      g.fillCircle(x+a,y+b,r);
    };

    const line = (a,b,c,d,color,width=1) => {
      g.lineStyle(width,color);
      g.lineBetween(x+a,y+b,x+c,y+d);
    };

    const poly = (points,color) => {
      g.fillStyle(color);

      g.fillPoints(
        points.map(([a,b])=>({
          x:x+a,
          y:y+b
        })),
        true
      );
    };

    g.fillStyle(0x405870,0.25);
    g.fillEllipse(x,y+25,42,10);

    // Медведь.
    if (type === 'bear') {
      const brown = 0xa97446;
      const light = 0xc5925f;
      const cream = 0xe5c59c;

      oval(-10,18+step,18,18,ink);
      oval(10,18-step,18,18,ink);

      oval(-10,17+step,15,15,brown);
      oval(10,17-step,15,15,brown);

      for (const side of [-1,1]) {
        line(
          side*13,2,
          side*23,cheer?armY:10,
          ink,15
        );

        line(
          side*13,2,
          side*23,cheer?armY:10,
          brown,11
        );
      }

      oval(0,4,37,40,ink);
      oval(0,4,33,36,light);
      oval(0,7,21,24,cream);

      for (const side of [-1,1]) {
        circle(side*14,-31,10,ink);
        circle(side*14,-31,8,brown);
        circle(side*14,-31,5,cream);
      }

      circle(0,-19,20,ink);
      circle(0,-19,18,light);

      oval(0,-11,20,14,cream);

      for (const side of [-1,1]) {
        circle(side*7,-22,2.5,ink);
        circle(side*7-0.7,-23,0.8,0xffffff);
      }

      oval(0,-15,7,5,ink);

      line(0,-13,0,-9,ink);
      line(-4,-10,0,-8,ink);
      line(0,-8,4,-10,ink);

      poly([
        [-12,-3],[-12,8],[0,3]
      ],0x913d49);

      poly([
        [12,-3],[12,8],[0,3]
      ],0x913d49);

      circle(0,3,3,0xc94b51);

    // Кукла.
    } else if (type === 'doll') {
      oval(0,-22,37,44,ink);
      oval(0,-22,33,40,0x9a6a40);

      rect(-10,14,7,10+step,skin);
      rect(3,14,7,10-step,skin);

      oval(-7,25+step,13,6,ink);
      oval(7,25-step,13,6,ink);

      line(-12,-8,-22,armY+step,ink,9);
      line(12,-8,22,armY-step,ink,9);

      line(-12,-8,-22,armY+step,skin,6);
      line(12,-8,22,armY-step,skin,6);

      circle(-13,-8,6,0x527aa2);
      circle(13,-8,6,0x527aa2);

      poly([
        [-12,-13],
        [12,-13],
        [24,23],
        [-24,23]
      ],ink);

      poly([
        [-10,-11],
        [10,-11],
        [21,21],
        [-21,21]
      ],0x527aa2);

      poly([
        [-7,-7],
        [7,-7],
        [13,17],
        [-13,17]
      ],0xe3edf2);

      line(-20,18,20,18,gold,2);

      rect(-12,-1,24,4,0x385575);

      circle(0,-25,15,ink);
      circle(0,-25,13,skin);

      poly([
        [-13,-28],
        [-8,-37],
        [8,-37],
        [13,-27],
        [1,-32]
      ],0x9a6a40);

      for (const side of [-1,1]) {
        circle(side*5,-26,2,ink);
        circle(side*8,-21,2,0xc88788);
      }

      line(-3,-18,3,-18,0xa85c62,2);

      poly([
        [-11,-37],
        [-23,-44],
        [-22,-32]
      ],0x913d49);

      poly([
        [-11,-37],
        [-2,-44],
        [-2,-32]
      ],0x913d49);

      circle(-11,-37,3,gold);

    // Оловянный солдатик.
    } else {
      rect(-12,10,10,15+step,ink);
      rect(2,10,10,15-step,ink);

      rect(-14,21+step,14,5,0x151f2b);
      rect(1,21-step,14,5,0x151f2b);

      for (const side of [-1,1]) {
        const handX =
          side*(cheer?26:16);

        const handY = cheer?armY:12;

        line(
          side*14,-8,
          handX,handY,
          ink,10
        );

        line(
          side*14,-8,
          handX,handY,
          0x376a62,7
        );

        circle(handX,handY,4,skin);
      }

      rect(-15,-13,30,31,ink);
      rect(-13,-11,26,27,0x376a62);

      line(-11,-10,11,11,0xe6e3cf,4);

      rect(-16,-13,10,4,gold);
      rect(6,-13,10,4,gold);

      rect(-13,8,26,4,ink);
      rect(-3,8,6,4,gold);

      circle(0,-6,2,gold);
      circle(0,1,2,gold);

      rect(-12,-35,24,23,ink);
      rect(-10,-33,20,19,skin);

      circle(-5,-25,2,ink);
      circle(5,-25,2,ink);

      line(-4,-18,4,-18,0x72513f,2);

      rect(-15,-49,30,17,ink);
      rect(-12,-47,7,10,0x40596c);

      rect(-15,-36,30,3,gold);
      rect(-17,-33,34,3,ink);

      circle(0,-42,3,gold);

      poly([
        [4,-49],
        [12,-58],
        [15,-50]
      ],0x913d49);
    }
  }

  startParty() {
    if (this.partyStarted) return;

    this.partyStarted = true;
    this.partyLastTime = PARTY_START;

    this.partyPlaque.setVisible(true);
    this.partyText.setVisible(true);

    for (let i=0;i<48;i++) {
      this.sweets.push({
        x:125+Math.random()*1030,
        y:140-Math.random()*430,

        speed:105+Math.random()*95,
        drift:(Math.random()-0.5)*32,

        angle:Math.random()*Math.PI*2,
        spin:(Math.random()-0.5)*3,

        size:0.75+Math.random()*0.45,

        kind:i%4,
        color:COLORS[i%COLORS.length],

        alpha:1,
      });
    }

    for (const crying of [false,true]) {
      const sound = makePartySound(this,crying);

      if (sound) {
        this.partySounds.push(sound);
      }
    }
  }

  drawParty() {
    const delta = clamp(
      this.elapsed-this.partyLastTime,
      0,50
    );

    this.partyLastTime = this.elapsed;

    const g = this.partyGraphics;
    g.clear();

    const time = this.elapsed-PARTY_START;

    // Сладости.
    for (const p of this.sweets) {
      p.y += p.speed*delta/1000;
      p.x += p.drift*delta/1000;
      p.angle += p.spin*delta/1000;

      if (p.y>575) {
        p.y = 110-Math.random()*100;
        p.x = 125+Math.random()*1030;
      }

      p.alpha =
        clamp((p.y-155)/30,0,1) *
        clamp((575-p.y)/45,0,1);

      if (p.alpha>0) {
        drawSweet(g,p);
      }
    }

    // Лежащий король.
    const angle =
      -Math.PI/2+
      Math.sin(time/100)*0.018;

    this.fallenKing.setRotation(angle);

    const c = Math.cos(angle);
    const s = Math.sin(angle);

    const ex = 345+(-11*c+29*s);
    const ey = 500+(-11*s-29*c);

    // Слезинки.
    for (let i=0;i<3;i++) {
      const p = (time/650+i/3)%1;

      const x = ex+Math.sin(p*3)*5;
      const y = ey+p*28;

      g.fillStyle(
        0x63b9e6,
        1-p*0.7
      );

      g.fillEllipse(x,y,5,9);

      g.fillStyle(0xe5f7ff,1-p);
      g.fillCircle(x-1,y-2,1.4);
    }
  }

  drawVictory() {
    const g = this.actors;
    g.clear();

    const open = this.elapsed>=2600;

    const heroX = lerp(
      220,820,
      this.elapsed/2500
    );

    const walking = this.elapsed<2500;
    const party = this.elapsed>=PARTY_START;

    if (party) {
      this.startParty();
    }

    drawPlayer(
      g,
      heroX,465,
      open?'left':'right',
      walking?this.elapsed*0.014:0
    );

    if (open) {
      this.drawCage(g,true);
    }

    const toys = [
      'bear',
      'doll',
      'soldier'
    ];

    for (let i=0;i<3;i++) {
      const p = clamp(
        (this.elapsed-2700-i*180)/1800,
        0,1
      );

      const x = lerp(
        965+i*65,
        470+i*105,
        p
      );

      const jump = party
        ? Math.abs(
            Math.sin(
              (this.elapsed-PARTY_START)/155+
              i*0.8
            )
          )*30
        : 0;

      const y =
        465-Math.sin(p*Math.PI)*15-jump;

      const walk =
        party || (p>0 && p<1)
          ? this.elapsed*0.014
          : 0;

      this.drawToy(
        g,x,y,
        toys[i],
        walk
      );
    }

    if (!open) {
      this.drawCage(g,false);
    }

    this.setHeader(this.elapsed>=2900);

    if (party) {
      this.drawParty();
    }
  }

  drawDefeat() {
    const g = this.actors;
    g.clear();

    const approach = clamp(
      (this.elapsed-700)/1300,
      0,1
    );

    const escort = clamp(
      (this.elapsed-2200)/2200,
      0,1
    );

    const kingX = this.elapsed<2200
      ? lerp(820,445,approach)
      : lerp(445,820,escort);

    const playerX = this.elapsed<2200
      ? 390
      : lerp(390,1035,escort);

    this.fallenHero.clear();

    if (this.elapsed<2000) {
      this.fallenHero.setPosition(
        playerX,475
      );

      this.fallenHero.setRotation(
        -Math.PI/2
      );

      drawPlayer(
        this.fallenHero,
        0,0,'right',0
      );

    } else {
      drawPlayer(
        g,
        playerX,465,
        'right',
        escort>0 && escort<1
          ? this.elapsed*0.014
          : 0
      );
    }

    drawKing(
      g,
      kingX,455,
      this.elapsed,
      false,false
    );

    drawSoldierMouse(
      g,1110,485,
      -1,false,false
    );

    drawSoldierMouse(
      g,1170,495,
      -1,true,false
    );

    this.drawCage(
      g,
      this.elapsed<4400
    );

    this.setHeader(this.elapsed>=4400);
  }

  showDefeatButtons() {
    this.createButton(
      625,
      bt('retryBoss'),
      ()=>{
        this.scene.start(
          'BossScene',
          this.checkpoint
        );
      }
    );

    this.createButton(
      680,
      t('menu'),
      ()=>{
        this.scene.start('MenuScene');
      }
    );
  }

  // Новые кнопки в стиле главного меню.
  createButton(y,label,action) {
    const p = this.colors;

    const g = this.add.graphics()
      .setDepth(3.2);

    const paint = active => {
      g.clear();

      plaque(
        g,
        390,y-22,
        500,44,
        p,
        active
      );
    };

    paint(false);

    this.add.text(
      640,y,label,
      {
        fontFamily:'Georgia, Times New Roman, serif',
        fontSize:'22px',
        fontStyle:'bold',
        color:p.title,
      }
    ).setOrigin(0.5).setDepth(3.3);

    const hit = this.add.zone(
      640,y,500,44
    ).setDepth(3.4)
      .setInteractive({
        useHandCursor:true
      });

    hit.on('pointerover',()=>{
      paint(true);
    });

    hit.on('pointerout',()=>{
      paint(false);
    });

    hit.once('pointerdown',action);
  }

  update(time,delta) {
    if (this.endingFinished) return;

    this.elapsed += Math.min(delta,50);

    if (this.won) {
      this.drawVictory();

      if (this.elapsed>=VICTORY_END) {
        this.endingFinished = true;

        this.scene.start(
          'ResultScene',
          this.result
        );
      }

    } else {
      this.drawDefeat();

      if (this.elapsed>=5000) {
        this.endingFinished = true;
        this.showDefeatButtons();
      }
    }
  }
}
