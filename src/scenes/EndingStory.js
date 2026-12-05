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

const PARTY_TEXT = {
  ru: 'Ура! Спасибо, Щелкунчик!',
  en: 'Hooray! Thank you, Nutcracker!',
  kk: 'Алақай! Рақмет, Щелкунчик!',
};

const COLORS = [
  0xd64b50,
  0xe5b75e,
  0x70b495,
  0x8c80c4,
  0x64b6d8
];

function drawSweet(g, p) {
  const c = Math.cos(p.angle);
  const s = Math.sin(p.angle);

  const point = (x, y) => ({
    x: p.x + (x*c - y*s)*p.size,
    y: p.y + (x*s + y*c)*p.size,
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

    g.lineStyle(width*p.size, color, p.alpha);
    g.lineBetween(A.x,A.y,B.x,B.y);
  };

  const dot = (x,y,r,color) => {
    const a = point(x,y);

    g.fillStyle(color,p.alpha);
    g.fillCircle(a.x,a.y,r*p.size);
  };

  if (p.kind === 0) {
    // Леденец-трость.
    const path = [
      [0,12],
      [0,8],
      [0,4],
      [0,0],
      [0,-4],
      [-2,-8],
      [-6,-9],
      [-10,-7],
      [-11,-3]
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
    // Конфета в обёртке.
    shape([
      [-6,0],[-14,-6],[-14,6]
    ],p.color);

    shape([
      [6,0],[14,-6],[14,6]
    ],p.color);

    dot(0,0,8,0x713c4b);
    dot(0,0,6.5,p.color);
    dot(-2,-2,2,0xfff2d8);

  } else if (p.kind === 2) {
    // Круглый леденец.
    line(0,2,0,15,0xffefd6,3);

    dot(0,-4,9,0x663f50);
    dot(0,-4,7.5,p.color);
    dot(0,-4,4,0xffe8c5);
    dot(0,-4,2,p.color);

  } else {
    // Шоколадка.
    shape([
      [-9,-12],
      [9,-12],
      [9,12],
      [-9,12]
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
    // Тихое мультяшное всхлипывание.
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
    // Аплодисменты.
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

  // Плавное затухание звука.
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

    this.cameras.main.setBackgroundColor('#192d3d');
    this.cameras.main.fadeIn(450);

    this.createCastle();

    this.fallenKing = this.add.graphics()
      .setDepth(1.9);

    this.actors = this.add.graphics()
      .setDepth(2);

    this.fallenHero = this.add.graphics()
      .setDepth(2.1);

    this.title = this.add.text(
      640,65,'',
      {
        fontFamily:'Georgia',
        fontSize:'43px',
        color:'#e4c68b',
        fontStyle:'bold',
      }
    ).setOrigin(0.5).setDepth(3);

    this.subtitle = this.add.text(
      640,125,'',
      {
        fontFamily:'Arial',
        fontSize:'23px',
        color:'#dceeff',
      }
    ).setOrigin(0.5).setDepth(3);

    if (this.won) {
      this.partyGraphics = this.add.graphics()
        .setDepth(2.5);

      this.partyText = this.add.text(
        640,183,'',
        {
          fontFamily:'Georgia',
          fontSize:'29px',
          fontStyle:'bold',
          color:'#fff0bd',
          stroke:'#3a2b30',
          strokeThickness:4,
        }
      ).setOrigin(0.5)
        .setDepth(3.1)
        .setVisible(false);

      this.events.once('shutdown', () => {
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
        false,
        false
      );
    }
  }

  createCastle() {
    this.add.rectangle(
      640,360,1100,460,0x405870
    ).setStrokeStyle(3,0x25394f);

    const walls = this.add.graphics();

    for (let row=0;row<5;row++) {
      for (let col=0;col<11;col++) {
        walls.lineStyle(1,0x344657,0.6);

        walls.strokeRect(
          90+col*100,
          150+row*65,
          100,65
        );
      }
    }

    this.add.rectangle(
      640,525,1100,150,0x9fb3c2
    );

    this.add.rectangle(
      640,450,1100,5,0xc9ae72
    );

    this.add.circle(
      170,310,53,0x25394f
    );

    this.add.rectangle(
      170,375,106,130,0x25394f
    );

    for (const x of [330,640,950]) {
      this.add.circle(
        x,230,48,0xc9ae72,0.08
      );

      this.add.rectangle(
        x,250,12,35,0x73664b
      );

      this.add.circle(
        x,224,10,0xffd38a
      );
    }
  }

  drawCage(g, open) {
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
        x+92,
        y+115,
        26,30,3
      );

      g.fillStyle(0x25394f);

      g.fillCircle(
        x+105,
        y+126,
        4
      );

    } else {
      g.lineStyle(5,0x9da9b3);

      g.strokeRect(
        x-75,
        y+8,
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

      g.lineBetween(
        x+a,y+b,
        x+c,y+d
      );
    };

    const poly = (points,color) => {
      g.fillStyle(color);

      g.fillPoints(
        points.map(([a,b]) => ({
          x:x+a,
          y:y+b
        })),
        true
      );
    };

    g.fillStyle(0x405870,0.25);
    g.fillEllipse(x,y+25,42,10);

    if (type === 'bear') {
      // Плюшевый медведь.
      const brown = 0xa97446;
      const light = 0xc5925f;
      const cream = 0xe5c59c;

      oval(-10,18+step,18,18,ink);
      oval(10,18-step,18,18,ink);

      oval(-10,17+step,15,15,brown);
      oval(10,17-step,15,15,brown);

      oval(-19,0,15,26,ink);
      oval(19,0,15,26,ink);

      oval(-19,0,11,22,brown);
      oval(19,0,11,22,brown);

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
        [-12,-3],
        [-12,8],
        [0,3]
      ],0x913d49);

      poly([
        [12,-3],
        [12,8],
        [0,3]
      ],0x913d49);

      circle(0,3,3,0xc94b51);

    } else if (type === 'doll') {
      // Кукла.
      oval(0,-22,37,44,ink);
      oval(0,-22,33,40,0x9a6a40);

      rect(-10,14,7,10+step,skin);
      rect(3,14,7,10-step,skin);

      oval(-7,25+step,13,6,ink);
      oval(7,25-step,13,6,ink);

      line(-12,-8,-22,6+step,ink,9);
      line(12,-8,22,6-step,ink,9);

      line(-12,-8,-22,6+step,skin,6);
      line(12,-8,22,6-step,skin,6);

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

    } else {
      // Оловянный солдатик.
      rect(-12,10,10,15+step,ink);
      rect(2,10,10,15-step,ink);

      rect(-14,21+step,14,5,0x151f2b);
      rect(1,21-step,14,5,0x151f2b);

      rect(-21,-11,9,25,ink);
      rect(12,-11,9,25,ink);

      rect(-19,-9,6,20,0x376a62);
      rect(13,-9,6,20,0x376a62);

      circle(-16,12,4,skin);
      circle(16,12,4,skin);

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

    this.partyText.setText(
      PARTY_TEXT[getLanguage()] ??
      PARTY_TEXT.ru
    ).setVisible(true);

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
      const sound = makePartySound(
        this,
        crying
      );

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

    // Падающие сладости.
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

    // Плач поверженного короля.
    const angle =
      -Math.PI/2+
      Math.sin(time/100)*0.018;

    this.fallenKing.setRotation(angle);

    const c = Math.cos(angle);
    const s = Math.sin(angle);

    const ex = 345+(-11*c+29*s);
    const ey = 500+(-11*s-29*c);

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

    this.partyText.setScale(
      1+Math.sin(time/240)*0.025
    );
  }

  drawVictory() {
    const g = this.actors;
    g.clear();

    const open = this.elapsed>=2600;

    const heroX = lerp(
      220,
      820,
      this.elapsed/2500
    );

    const walking = this.elapsed<2500;
    const party = this.elapsed>=PARTY_START;

    if (party) {
      this.startParty();
    }

    drawPlayer(
      g,
      heroX,
      465,
      open ? 'left' : 'right',
      walking ? this.elapsed*0.014 : 0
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
        465-
        Math.sin(p*Math.PI)*15-
        jump;

      const walk =
        party || (p>0 && p<1)
          ? this.elapsed*0.014
          : 0;

      this.drawToy(
        g,
        x,
        y,
        toys[i],
        walk
      );
    }

    if (!open) {
      this.drawCage(g,false);
    }

    if (this.elapsed>=2900) {
      this.title.setText(bt('freedom'));
      this.subtitle.setText(bt('victoryStory'));
    }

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
        playerX,
        475
      );

      this.fallenHero.setRotation(
        -Math.PI/2
      );

      drawPlayer(
        this.fallenHero,
        0,0,
        'right',
        0
      );

    } else {
      drawPlayer(
        g,
        playerX,
        465,
        'right',
        escort>0 && escort<1
          ? this.elapsed*0.014
          : 0
      );
    }

    // Оригинальный семиголовый король.
    drawKing(
      g,
      kingX,
      455,
      this.elapsed,
      false,
      false
    );

    // Мыши-охранники.
    drawSoldierMouse(
      g,
      1110,485,
      -1,false,false
    );

    drawSoldierMouse(
      g,
      1170,495,
      -1,true,false
    );

    this.drawCage(
      g,
      this.elapsed<4400
    );

    if (this.elapsed>=4400) {
      this.title.setText(t('defeat'));
      this.subtitle.setText(bt('captured'));
    }
  }

  showDefeatButtons() {
    this.createButton(
      615,
      bt('retryBoss'),
      () => {
        this.scene.start(
          'BossScene',
          this.checkpoint
        );
      }
    );

    this.createButton(
      675,
      t('menu'),
      () => {
        this.scene.start('MenuScene');
      }
    );
  }

  createButton(y,label,action) {
    const background = this.add.rectangle(
      640,y,430,48,0x2f5d8a
    ).setStrokeStyle(
      2,0x729cc3
    ).setDepth(3);

    const text = this.add.text(
      640,y,label,
      {
        fontFamily:'Arial',
        fontSize:'22px',
        color:'#ffffff',
      }
    ).setOrigin(0.5).setDepth(4);

    background.setInteractive({
      useHandCursor:true
    });

    background.on('pointerover',() => {
      background.setFillStyle(0x3d74aa);
      text.setScale(1.03);
    });

    background.on('pointerout',() => {
      background.setFillStyle(0x2f5d8a);
      text.setScale(1);
    });

    background.once(
      'pointerdown',
      action
    );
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