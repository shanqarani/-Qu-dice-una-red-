let nodes = [];
let sounds = [];
let currentSound = null;
let activeNode = null;

let data = [
  {
    url: "https://raw.githubusercontent.com/shanqarani/TP/main/AVALON.mp3",
    text: "Los jóvenes aprendices de los artesanos expertos comenzaban sus prácticas pelando manzanas, tomates, tuberculos y cítricos para dominar la técnica, procurando quitar solo la cáscara con las cuchillas menos afiladas.\n\nSavanaá descendía de un extenso linaje de talladores del ébano. Su legado se nutrió de esta honrada profesión hasta Avalón III, \"El Notable\", que nació con un ligero tembleque en sus manos."
  },
  {
    url: "https://raw.githubusercontent.com/shanqarani/TP/main/BALLENAS.mp3",
    text: "Existen tres tipos de cefalópodos que, si pasaran por al lado de una ballena joven, esta perdería su sentido auditivo y comenzaría a nadar en círculos."
  },
  {
    url: "https://raw.githubusercontent.com/shanqarani/TP/main/CORAL.mp3",
    text: "Entre dos cortaderas a la orilla del río Diamante se encuentra una piedra con forma de nutria, en cuanto una serpiente coral se arrastre sobre ella, se volverá falsa coral."
  },
  {
    url: "https://raw.githubusercontent.com/shanqarani/TP/main/HIENAS.mp3",
    text: "Cuando una hiena entre a parir a una cueva oscura, las crías le saldrán por la boca, pero no habrá manera de comprobarlo."
  },
  {
    url: "https://raw.githubusercontent.com/shanqarani/TP/main/MULETILLAS.mp3",
    text: "Luciano usa muletillas al hablar. Rodrigo una prótesis entera. Cosa que preocupa mucho a Yudith, que acaba de recibirse de fonoaudióloga."
  },
  {
    url: "https://raw.githubusercontent.com/shanqarani/TP/main/PEONES.mp3",
    text: "Los tableros de ajedrez salvajes no tienen reglas, más bien responden a una ley muy simple: en cuanto un peón avance, avanzarán también todos los demás."
  },
  {
    url: "https://raw.githubusercontent.com/shanqarani/TP/main/PIONERO.mp3",
    text: "En la clase de hoy no hablaremos ni del abuso de la palabra pionero, ni de quienes lo perpetúan."
  },
  {
    url: "https://raw.githubusercontent.com/shanqarani/TP/main/PLAYA.mp3",
    text: "Podría afirmar con total seguridad que mi visita a playa Santa Lucía ocurrió en un sueño sino hubiera despertado mojado y con los bolsillos llenos de arena."
  },
  {
    url: "https://raw.githubusercontent.com/shanqarani/TP/main/RUMORES.mp3",
    text: "Hay corrientes de aire que se sienten atraídas hacia los valles del norte de Tanzania, cuando sus habitantes abran las ventanas, los rumores correrán por todo el pueblo. Cuando las ramas de las acacias pierdan sus hojas, los rumores se detendrán."
  },
  {
    url: "https://raw.githubusercontent.com/shanqarani/TP/main/VENTILADOR.mp3",
    text: "Hay que tener mucho cuidado al momento de estirarse debajo de un ventilador de techo y preferentemente no hacerlo."
  }
];

function setup() {
  createCanvas(windowWidth, windowHeight);
  textFont('Georgia');

  for (let i = 0; i < data.length; i++) {
    sounds[i] = loadSound(data[i].url);
  }

  generateNodes();
}

function draw() {
  background(3, 6, 18);

  drawConnections();

  for (let n of nodes) {
    n.display();
  }

  if (activeNode) {
    drawOverlay(activeNode);
  }
}

// ------------------------
function generateNodes() {
  nodes = [];
  let margin = 120;
  let minDist = 100;

  for (let i = 0; i < data.length; i++) {
    let attempts = 0;
    let placed = false;

    while (!placed && attempts < 500) {
      let x = random(margin, width - margin);
      let y = random(margin, height - margin);

      let valid = true;

      for (let n of nodes) {
        if (dist(x, y, n.x, n.y) < minDist) {
          valid = false;
          break;
        }
      }

      if (valid) {
        let name = getName(data[i].url);
        nodes.push(new Node(x, y, name, sounds[i], data[i].text));
        placed = true;
      }

      attempts++;
    }

    if (!placed) {
      let x = random(margin, width - margin);
      let y = random(margin, height - margin);
      let name = getName(data[i].url);
      nodes.push(new Node(x, y, name, sounds[i], data[i].text));
    }
  }
}

// ------------------------
function drawConnections() {
  stroke(200, 220, 255, 80);
  strokeWeight(2.5);

  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {

      let n1 = nodes[i];
      let n2 = nodes[j];

      let d = min(
        dist(mouseX, mouseY, n1.x, n1.y),
        dist(mouseX, mouseY, n2.x, n2.y)
      );

      let wave = 0;

      if (d < 120) {
        wave = sin(frameCount * 0.5 + i) * 6;
      }

      line(n1.x + wave, n1.y, n2.x - wave, n2.y);
    }
  }
}

// ------------------------
function mousePressed() {

  // 👉 SI HAY OVERLAY ACTIVO → CERRAR TODO
  if (activeNode) {
    if (currentSound && currentSound.isPlaying()) {
      currentSound.stop();
    }
    activeNode = null;
    return;
  }

  // 👉 SI NO HAY OVERLAY → INTERACTUAR CON NODOS
  for (let n of nodes) {
    if (n.isHovered()) {

      if (currentSound && currentSound.isPlaying()) {
        currentSound.stop();
      }

      currentSound = n.sound;
      currentSound.play();

      activeNode = n;

      currentSound.onended(() => {
        activeNode = null;
      });

      break;
    }
  }
}

// ------------------------
function drawOverlay(node) {
  push();

  fill(0, 0, 0, 240);
  rect(0, 0, width, height);

  fill(255);
  textAlign(CENTER, CENTER);

  textSize(min(width, height) * 0.025);

  text(
    node.text,
    width * 0.2,
    height * 0.2,
    width * 0.6,
    height * 0.6
  );

  pop();
}

// ------------------------
class Node {
  constructor(x, y, name, sound, text) {
    this.x = x;
    this.y = y;
    this.name = name;
    this.sound = sound;
    this.text = text;
    this.size = 14;
  }

  display() {
    let hovered = this.isHovered();

    if (hovered) {
      let glow = 40 + sin(frameCount * 0.4) * 15;
      fill(255, 255, 255, 50);
      circle(this.x, this.y, glow);
    }

    fill(255);
    noStroke();
    circle(this.x, this.y, this.size);

    fill(180);
    textSize(12);
    textAlign(CENTER);
    text(this.name, this.x, this.y + 22);
  }

  isHovered() {
    return dist(mouseX, mouseY, this.x, this.y) < 20;
  }
}

// ------------------------
function getName(url) {
  let parts = url.split('/');
  let file = parts[parts.length - 1];
  return file.replace('.mp3', '');
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  generateNodes();
}