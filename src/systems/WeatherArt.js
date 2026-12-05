import { isMobileDevice as detectWeatherMobileV8 } from './MobileControls.js';
const MOBILE_WEATHER_LITE_V8 = detectWeatherMobileV8();
import { isMobileDevice } from './MobileControls.js';

const FLAKE_COUNT = isMobileDevice() ? 5 : 13;
import { TILE_SIZE } from '../config/level.js';

const MAP_X = 128;
const MAP_Y = 120;

const WARNING_SECONDS = 2;
const WARNING_MS = 1800;

const clamp = (v, min, max) =>
  Math.max(min, Math.min(max, v));

const fract = n => n - Math.floor(n);

function rect(g,x,y,w,h,color,alpha=1) {
  g.fillStyle(color,alpha);
  g.fillRect(x,y,w,h);
}

function ellipse(g,x,y,w,h,color,alpha=1) {
  g.fillStyle(color,alpha);
  g.fillEllipse(x,y,w,h);
}

function circle(g,x,y,r,color,alpha=1) {
  g.fillStyle(color,alpha);
  g.fillCircle(x,y,r);
}

function line(g,x1,y1,x2,y2,color,width=1,alpha=1) {
  g.lineStyle(width,color,alpha);
  g.lineBetween(x1,y1,x2,y2);
}

function floorColor(x,y) {
  const col = Math.floor(
    (x-MAP_X)/TILE_SIZE
  );

  const row = Math.floor(
    (y-MAP_Y)/TILE_SIZE
  );

  return (row+col)%2===0
    ? 0xdce9f2
    : 0xd1e1ec;
}

// Новый объёмный сугроб-укрытие.
function drawShelter(g,x,y) {
  const s = TILE_SIZE/64;

  const oval = (a,b,w,h,c,alpha=1) =>
    ellipse(
      g,
      x+a*s,y+b*s,
      w*s,h*s,
      c,alpha
    );

  const dot = (a,b,r,c) =>
    circle(
      g,
      x+a*s,y+b*s,
      r*s,c
    );

  // Тень на снегу.
  oval(0,15,60,24,0x466d86,0.3);

  // Тёмный контур.
  oval(0,8,58,42,0x4f7895);

  // Основание сугроба.
  oval(0,6,54,40,0x8bb5ce);

  // Голубые объёмные слои.
  oval(-15,1,28,34,0x719fbd);
  oval(13,3,31,39,0x719fbd);
  oval(0,-7,39,39,0x719fbd);

  // Белоснежные вершины.
  oval(-15,-2,24,28,0xe3f1f9);
  oval(13,0,27,32,0xc1dfed);
  oval(0,-10,34,32,0xf5fbff);

  // Блики.
  oval(-3,-13,20,12,0xffffff);
  oval(14,-6,15,9,0xf6fbff);

  // Нижние слои.
  oval(-10,13,27,7,0xb0d4e7);
  oval(10,17,25,6,0x729fbc);

  dot(-23,13,3,0xf6fbff);
  dot(23,15,3.5,0xe4f4fc);
}

// Постепенное накопление снега.
function drawBank(g,x,y,amount,wind,alpha) {
  if (amount<0.01) return;

  const size = TILE_SIZE-10;
  const left = x-size/2;
  const top = y-size/2;

  const h = clamp(amount,0,1);

  // При снегопаде масса растёт снизу.
  // При метели — с правой стороны.
  const point = (u,v) => wind
    ? {
        x:left+v*size,
        y:top+(1-u)*size
      }
    : {
        x:left+u*size,
        y:top+v*size
      };

  const shape = (points,color) => {
    g.fillStyle(color,alpha);

    g.fillPoints(
      points.map(([u,v])=>point(u,v)),
      true
    );
  };

  // Неровная снежная поверхность.
  const surface = u =>
    1-h*(
      0.85+
      Math.sin(u*9)*0.06+
      0.08*Math.sin(u*20)
    );

  const edge = Array.from(
    { length: MOBILE_WEATHER_LITE_V8 ? 6 : 11 },
    (_,i)=>{
      const u = i / (MOBILE_WEATHER_LITE_V8 ? 5 : 10);
      return [u,surface(u)];
    }
  );

  // Контур снежной массы.
  shape([
    [0,1],
    ...edge,
    [1,1]
  ],0x5c87a5);

  // Основной слой.
  shape([
    [0.035,1-h*0.10],

    ...edge.map(([u,v])=>[
      0.035+u*0.93,
      v+h*0.055
    ]),

    [0.965,1-h*0.10]
  ],0xb1d6e9);

  // Светлый верхний слой.
  shape([
    ...edge.map(([u,v])=>[
      0.035+u*0.93,
      v+h*0.045
    ]),

    ...edge.slice().reverse().map(([u,v])=>[
      0.035+u*0.93,
      v+h*0.23
    ])
  ],0xf1faff);

  // Ледяные грани.
  if (h>0.25) {
    shape([
      [0.12,1-h*0.12],
      [0.28,1-h*0.48],
      [0.48,1-h*0.12]
    ],0x8db8d2);

    shape([
      [0.62,1-h*0.12],
      [0.78,1-h*0.40],
      [0.94,1-h*0.12]
    ],0x98c3db);
  }
}

// Снежинки и потоки ветра внутри клетки.
function drawFlakes(
  g,x,y,seed,time,
  wind,strength
) {
  const size = TILE_SIZE-16;
  const left = x-size/2;
  const top = y-size/2;

  for (let i = 0; i < (MOBILE_WEATHER_LITE_V8 ? 3 : FLAKE_COUNT); i++) {
    const a = fract(
      Math.sin(
        (i+1)*31.17+seed
      )*43758.5453
    );

    const b = fract(
      Math.sin(
        (i+1)*17.81+seed
      )*24634.6345
    );

    const p = fract(
      b+time*(wind?0.0016:0.00065)
    );

    const sway =
      Math.sin(time/230+i)*0.065;

    const u = clamp(a+sway,0,1);

    const px =
      left+(wind?p:u)*size;

    const py =
      top+(wind?u:p)*size;

    const alpha =
      strength*(
        0.45+0.55*Math.sin(p*Math.PI)
      );

    if (wind) {
      // Горизонтальные потоки метели.
      line(
        g,
        Math.max(left,px-12),
        py+2,
        px,py,
        0xf4fbff,
        2,
        alpha
      );

      circle(
        g,px,py,
        1.5,
        0xffffff,
        alpha
      );

    } else {
      // Вертикально падающий снег.
      circle(
        g,px,py,
        1.7+(i%3)*0.55,
        0xf8fdff,
        alpha
      );

      if (i%4===0) {
        line(
          g,
          px-2,py,
          px+2,py,
          0xc4e7fa,
          1,
          alpha
        );
      }
    }
  }
}

// Отрисовка отдельной снежной преграды.
function drawGate(g,state,time,wind,warning) {
  const {object} = state.gate;

  const x = object.x;
  const y = object.y;

  const half = TILE_SIZE/2;
  const left = x-half;
  const top = y-half;

  // Скрываем прежний дизайн клетки.
  rect(
    g,left,top,
    TILE_SIZE,TILE_SIZE,
    floorColor(x,y)
  );

  if (state.closed) {
    // Ледяное основание закрытых ворот.
    rect(
      g,left+2,top+2,
      TILE_SIZE-4,
      TILE_SIZE-4,
      0x8bb4ce
    );

    rect(
      g,left+5,top+5,
      TILE_SIZE-10,
      TILE_SIZE-10,
      0xc0dceb
    );
  }

  drawBank(
    g,x,y,
    state.amount,
    state.bankWind,
    state.closed?1:0.65
  );

  if (state.closed) {
    // Выраженный контур закрытого блока.
    g.lineStyle(3,0x456c89);

    g.strokeRect(
      left+2,top+2,
      TILE_SIZE-4,
      TILE_SIZE-4
    );

    line(
      g,
      left+6,top+6,
      left+TILE_SIZE-6,
      top+6,
      0xf2faff,
      2
    );

  } else {
    // Отметки открытого прохода.
    for (const sx of [-1,1]) {
      for (const sy of [-1,1]) {
        const cx = x+sx*(half-5);
        const cy = y+sy*(half-5);

        line(
          g,
          cx,cy,
          cx-sx*7,cy,
          0x729cb5,1.5
        );

        line(
          g,
          cx,cy,
          cx,cy-sy*7,
          0x729cb5,1.5
        );
      }
    }
  }

  const strength =
    warning>0 || state.transition>0
      ? 0.9
      : state.closed
        ? 0.28
        : 0;

  if (strength) {
    drawFlakes(
      g,x,y,
      state.seed,
      time,
      wind,
      strength
    );
  }
}

export function withWeatherArt(SceneClass) {
  return class extends SceneClass {
    create(...args) {
      super.create(...args);

      this.weatherGraphics =
        this.add.graphics().setDepth(2.4);

      this.weatherTime = 0;
      this.weatherWarning = 0;
      this.weatherPhase = this.snow.phase;

      // Состояние настоящих снежных ворот.
      this.weatherGates = this.gates.map(
        (gate,i)=>{
          const closed =
            !!gate.object.body.enable;

          gate.object.setVisible(false);

          return {
            gate,
            closed,
            amount:closed?1:0,
            bankWind:this.snow.phase===1,
            seed:27+i*53,
            transition:0
          };
        }
      );

      // Перерисовываем существующие укрытия.
      const snowPlay = this.snowPlay;

      if (snowPlay?.pileGraphics) {
        const g = snowPlay.pileGraphics;

        g.clear();

        for (const pile of snowPlay.piles) {
          drawShelter(
            g,
            pile.x,
            pile.y
          );
        }
      }

      this.renderWeather(0);
    }

    renderWeather(delta) {
      if (MOBILE_WEATHER_LITE_V8) {
        const warning = this.snow.remainingSeconds <= WARNING_SECONDS;
        const phaseChanged = this.snow.phase !== this.weatherPhase;
        const gateChanged = this.weatherGates.some(state =>
          state.closed !== Boolean(state.gate.object.body.enable)
        );
        const warningChanged = warning !== this.liteWarningV8;
        if (delta === 0) this.liteWeatherDeltaV8 = 0;
        this.liteWeatherDeltaV8 = (this.liteWeatherDeltaV8 ?? 0) + clamp(delta, 0, 50);
        if (delta > 0 && !phaseChanged && !gateChanged && !warningChanged && this.liteWeatherDeltaV8 < 64) return;
        delta = this.liteWeatherDeltaV8;
        this.liteWeatherDeltaV8 = 0;
        this.liteWarningV8 = warning;
      }
      const dt = clamp(delta, 0, MOBILE_WEATHER_LITE_V8 ? 250 : 50);

      const phase = this.snow.phase;

      const remaining =
        this.snow.remainingSeconds;

      const changed =
        phase!==this.weatherPhase;

      this.weatherPhase = phase;
      this.weatherTime += dt;

      // Подготовка к смене погоды.
      if (
        changed ||
        !Number.isFinite(remaining) ||
        remaining>WARNING_SECONDS
      ) {
        this.weatherWarning = 0;

      } else {
        this.weatherWarning = Math.min(
          1,
          this.weatherWarning+
          dt/WARNING_MS
        );
      }

      const warning =
        this.weatherWarning;

      // Во время предупреждения
      // показываем наступающую погоду.
      const wind = warning>0
        ? phase===0
        : phase===1;

      const g = this.weatherGraphics;

      g.clear();

      for (const state of this.weatherGates) {
        const closed =
          !!state.gate.object.body.enable;

        if (closed!==state.closed) {
          state.transition = 1000;

          if (
            closed &&
            state.amount<0.05
          ) {
            state.bankWind = phase===1;
          }
        }

        // Направление новой снежной массы.
        if (
          !closed &&
          state.amount<0.02 &&
          warning>0
        ) {
          state.bankWind = wind;
        }

        state.closed = closed;

        state.gate.object.setVisible(false);

        // Плавное накопление и исчезновение снега.
        const target = closed
          ? 1-0.70*warning
          : 0.85*warning;

        const speed =
          dt/(warning>0?220:420);

        state.amount +=
          (target-state.amount)*
          Math.min(1,speed);

        if (
          Math.abs(
            target-state.amount
          )<0.003
        ) {
          state.amount = target;
        }

        state.transition = Math.max(
          0,
          state.transition-dt
        );

        drawGate(
          g,
          state,
          this.weatherTime,
          wind,
          warning
        );
      }
    }

    update(time,delta) {
      const blocked =
        this.finished ||
        this.pauseRequested ||
        this.pashalka?.active;

      super.update(time,delta);

      if (
        blocked ||
        this.finished ||
        this.pauseRequested ||
        this.pashalka?.active
      ) return;

      this.renderWeather(delta);
    }
  };
}