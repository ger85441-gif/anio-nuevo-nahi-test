// Cambiar a false antes de enviar a Nahi
const TEST_MODE = true;

window.APP_CONFIG = {
  TEST_MODE: TEST_MODE,
  TARGET_ISO: '2027-01-01T00:00:00-03:00',

  // Texto exacto de la carta (Escena 3)
  LETTER_TEXT:
    'Feliz año nuevo, mi amor. Me alegra saber que no te quedas en mi 2026 y que vas a seguir en mi vida durante 2027. sos el amor de mi vida, la carta no es muy larga, no puedo escribir nada que no sepas o que no te haya dicho antes, solamente, gracias, gracias por estar para mi en los malos y buenos momentos, gracias por aguantar mi manera de amar asfixiante y mi inmadurez, te amo muchisimo gorda.',

  // Exactamente las 12 uvas (Escena 4)
  GRAPES_LIST: [
    'besar tu frente',
    'abrazarte',
    'tus ojos',
    'tu altura',
    'tu forma de ser (lo que más me gusta)',
    'la paz que me das',
    'apoyarme en tus hombros',
    'tus mates lavados',
    'tu habilidad de maquillar, sos la mejor',
    'tu amor con tus gatitos',
    'tu amor con tus hermanos',
    'todo lo que sos'
  ],

  // Fotos reutilizadas de la página de Navidad (Escena 5)
  PHOTOS: [
    { id: '01', title: 'Segunda cita', img: 'images/01-segunda-cita.jpg', pos: 'center center' },
    { id: '02', title: 'Foto de cerca', img: 'images/02-foto-de-cerca.jpg', pos: 'center center' },
    { id: '03', title: 'Moto Moto', img: 'images/03-moto-moto.jpg', pos: 'center 30%' },
    { id: '04', title: 'Renegar', img: 'images/04-renegar.jpg', pos: 'center 25%' },
    { id: '05', title: 'Hermosa', img: 'images/05-hermosa.jpg', pos: 'center 25%' },
    { id: '06', title: 'Noche', img: 'images/06-noche.jpg', pos: 'center 35%' },
    { id: '07', title: 'Durmiendo', img: 'images/07-durmiendo.jpg', pos: 'center 30%' },
    { id: '08', title: 'Jugando Brawl', img: 'images/08-jugando-brawl.jpg', pos: 'center 35%' },
    { id: '09', title: 'Durmiendo yo', img: 'images/09-durmiendo-yo.jpg', pos: 'center 25%' },
    { id: '10', title: 'River Campeón', img: 'images/10-river-campeon.jpg', pos: 'center 25%' },
    { id: '11', title: 'Nosotros ♥', img: 'images/11-nosotros.jpg', pos: 'center 22%' }
  ],

  // Textos exactos del minijuego de Truco (Escena 7)
  TRUCO_WANT_TEXT: 'Con vos quiero todo',
  TRUCO_SECRET_CARD_TEXT: 'ya me ganaste el corazon y ahora tambien el truco, te amo.',

  // Textos del minijuego de Monopoly (Escena 8)
  MONOPOLY_JAIL_TITLE: 'Presa por robarme el corazón',
  MONOPOLY_JAIL_CARD: 'Válida por un beso a Gero 💋',
  MONOPOLY_BANKRUPT_TEXT: 'Ya no me queda nada, porque ya sos dueña de todo lo mío. Te amo.',

  // Textos exactos del minijuego de Chinchón (Escena 9)
  CHINCHON_GERO_LINE: 'no pude armar nada, al menos no en estas reglas.',
  CHINCHON_LETTERS: ['T', 'E', 'A', 'M', 'O', '♡', '!'],

  // Texto tierno de Moto Moto (Escena 10)
  MOTOMOTO_FINAL_TEXT: 'Tus caricias son mimitos para mi alma. Gero me conto que le pasa lo mismo',

  // Texto exacto de la Tienda de Gero (Escena 11)
  SHOP_ERROR_TEXT: 'Error: esta compra no puede ser procesada. Razon: Ya sos dueña de eso.',

  // Textos exactos de El Juicio de Bakugo (Escena 12)
  BAKUGO_LINES: [
    'Ese te va a llevar a las 4 de la mañana con lluvia?',
    'Ese vive gritando',
    'Yo te amo mas gorda te lo juro'
  ],

  // Texto exacto de Free Fire — Modo Dúo (Escena 13)
  FF_BOOYAH_TEXT: 'Ganamos amor. gracias por levantarme cuando mas lo necesite, tanto en el free como en la vida.',

  // Texto exacto de la Máquina Expendedora de Takis (Escena 14)
  TAKIS_TICKET_TEXT: 'como podes comer esto dios pica una banda te amo aunque te agarre hemorroides en 2 meses por exceso de takis',

  // Texto exacto de Tutorial de Nahi — Maquillando a Gero (Escena 15)
  MAKEUP_SCORE_TEXT: '1000/10 — La mejor maquilladora, aunque sin nada ya sos la más hermosa.',

  // Texto exacto de Adopt Me — Huevo Legendario 2027 (Escena 16)
  ADOPTME_PET_LABEL: 'MASCOTA ÚNICA: Gero (No se tradea — Dueña: Nahi)',

  // Premios del Raspa y Gana 2027 (Escena 17 — siempre sale 400 Robux)
  SCRATCH_PRIZES: ['1 Squishy', '1 Takis', '400 Robux'],
  SCRATCH_WINNER: '400 Robux',
  WHATSAPP_PHONE: '5492475400943',
  SCRATCH_VOUCHER_URL: 'https://ger85441-gif.github.io/anio-nuevo-nahi/premio-400-robux.html',

  // Texto exacto final (Escena 23)
  FINALE_TEXT: 'feliz año nuevo gorda, te amo mucho. att: Gero'
};

// Configuración editable del juego point-and-click "Rescatá a Gero" (Escena 19)
window.RESCATE_CONFIG = {
  // Código de 4 números del cofre del castillo (la pista del escenario lo usa automáticamente)
  CHEST_CODE: '2010',
  CHEST_CLUE_TEXT: 'El día en que empezó todo lo bueno:',
  CHEST_CLUE_SUB: 'Día / Mes',

  VICTORY_TEXT: 'SALVASTE A GERO, Y EN EL JUEGO TAMBIEN!',

  ROOMS: {
    bedroom: 'Habitación',
    plaza: 'Plaza',
    castle: 'Castillo',
    cell: 'Celda'
  },

  ITEMS: {
    key: { name: 'Llave dorada', tip: 'Abrir el cajón' },
    food: { name: 'Semillas', tip: 'Darle al pájaro' },
    net: { name: 'Red', tip: 'Sacar de la fuente' },
    fullHeart: { name: 'Corazón entero', tip: 'Entregar a Gero' }
  },

  DIALOGUES: {
    intro: '¡Gero está encerrado y su corazón se partió en 5! Voy a juntar las partes y rescatarlo.',
    pillowHeart: '¡Sí! Había una parte del corazón abajo de la almohada. ¿Por qué duerme sobre esto?',
    pillowEmpty: 'Solo queda una pelusa con forma de Takis. Nada más por acá.',
    paintingKey: '¡Qué cuadro más torcido! ¡Mirá, escondía una llave dorada atrás!',
    paintingDone: 'Ahora está derecho. Mi lado perfeccionista agradece.',
    drawerLocked: 'Está cerrado con llave. Voy a tener que revisar la pieza.',
    drawerUnlock: '¡Adentro del cajón! Ya tengo otra parte del corazón.',
    drawerEmpty: 'Cajón vacío… excepto por dos medias que no hacen par.',
    slipperJoke: 'La chancla táctica. Mejor la dejo ahí, todavía no me hizo nada.',
    foodPickup: '¡Un paquete de semillas! Perfecto para negociar con la mafia emplumada.',
    netPickup: 'Una red de mariposas. Me sirve para pescar cosas sospechosas.',
    birdNoFood: '¡Eh, pájaro! Soltá eso. Parece que no negocia sin comida.',
    birdWrongItem: 'El pájaro me miró con cara de "¿en serio me das eso?"',
    birdTrade: '¡Trato hecho! Te di semillas y me diste la parte del corazón. Buen servicio.',
    birdDone: 'Está pancho digiriendo. Ya no tiene nada brillante.',
    fountainNoNet: 'Veo algo brillando en el fondo… ¡pero el agua está helada! Necesito algo para sacarlo.',
    fountainWrongItem: 'No creo que eso sirva para pescar adentro de la fuente.',
    fountainFish: '¡La pesqué! Una parte más del corazón, apenas mojada.',
    fountainDone: 'Ahora solo hay monedas y deseos que probablemente digan "más Robux".',
    clueReadPrefix: '¡Mirá el estandarte! Dice:',
    chestWrongCode: 'Nop, ese código no abre. Probá leyendo el estandarte de la pared.',
    chestUnlock: '¡CLICK! ¡La última parte del corazón de Gero!',
    chestEmpty: 'El cofre ya está abierto y vacío.',
    doorLocked: 'La puerta gigante tiene un candado con forma de corazón. Me faltan partes.',
    doorOpenNow: '¡La puerta del castillo se abrió! Vamos a sacar a Gero.',
    heartComplete: '¡EL CORAZÓN ESTÁ COMPLETO! Brilló tanto que se abrió la puerta del castillo.',
    cellSadGero: 'Nahi… pensé que nadie iba a venir… hace un frío bárbaro acá.',
    cellDeliver: 'Tomá, gordo. Junté las 5 partes de tu corazón. ¡Vamonos de acá!',
    cellHappyGero: '¡NAHI! ¡Me salvaste el corazón entero! Te amo muchísimo, gorda.'
  },

  HINTS: {
    pillow: 'Pista: Revisá debajo de la almohada de la cama en la Habitación.',
    key: 'Pista: Ese cuadro torcido de la Habitación esconde algo atrás…',
    drawer: 'Pista: Seleccioná la Llave dorada abajo y tocá el cajón de la mesa de luz.',
    food: 'Pista: En la Plaza hay una bolsa de semillas sobre el banco.',
    bird: 'Pista: Seleccioná las Semillas y dáselas al pájaro del árbol en la Plaza.',
    net: 'Pista: En la Plaza hay una red escondida entre los arbustos.',
    fountain: 'Pista: Seleccioná la Red y usala en la fuente de la Plaza.',
    clue: 'Pista: En el Castillo, mirá el estandarte de la pared para ver el código del cofre.',
    chest: 'Pista: Tocá el cofre del Castillo e ingresá el código de 4 números del estandarte.',
    door: 'Pista: ¡Ya tenés las 5 partes! Entrá por la puerta abierta del Castillo.',
    deliver: 'Pista: Tocá a Gero (o las rejas de la celda) para entregarle su corazón completo.'
  }
};

// Configuración editable del minijuego "Operación al Corazón de Gero" (Escena 20)
window.CIRUGIA_CONFIG = {
  // Las primeras 8 frases salen garantizadas en los primeros chorros
  WORDS: [
    'Nahi te amo',
    'Nahi te extraño',
    'Nahi te necesito',
    'Nahi',
    'Nahiara',
    'Amor de mi vida',
    'Gorda',
    'Labubu',
    'Mi lugar seguro',
    'La más hermosa',
    'Tus ojos',
    'Besar tu frente',
    'Abrazarte',
    'Tus mates lavados',
    'Mi dormilona linda',
    'Mi paz',
    '20/10',
    'La mejor maquilladora',
    'Moto Moto',
    'Takis Fuego'
  ],
  STEPS: [
    {
      id: 'stethoscope',
      icon: '🩺',
      label: 'Escuchar',
      taps: 3,
      bpm: 148,
      docStart: 'Doctor, el paciente Gero tiene palpitaciones raras. ¡Tocá el corazón para escuchar!',
      docHit: 'No suena "tum-tum"… ¡suena "Nahi-Nahi"! Sigamos escuchando.'
    },
    {
      id: 'scalpel',
      icon: '🔪',
      label: 'Incisión',
      taps: 4,
      bpm: 240,
      docStart: 'Preparando bisturí… tocá o deslizá sobre la línea punteada para abrir.',
      docHit: '¡Epa! ¡No sale sangre! ¡Están saliendo palabras de Nahi a presión!'
    },
    {
      id: 'flashlight',
      icon: '🔦',
      label: 'Revisar',
      taps: 4,
      bpm: 999,
      docStart: 'A ver qué hay adentro con la linterna… tocá el corazón.',
      docHit: '¡No hay cura! Está llenísimo de Labubu, Takis, paz y amor por Nahiara.'
    },
    {
      id: 'bandaid',
      icon: '🩹',
      label: 'Curita',
      taps: 2,
      bpm: 0, // 0 => ∞ ♥
      docStart: 'No hace falta coserlo, ya funciona perfecto. Poné la curita de corazón.',
      docHit: '¡Cirugía completada! Mirá el parte médico oficial.'
    }
  ],
  REPORT: {
    patient: 'Gero',
    bloodType: 'Nahi+',
    diagnosis: 'Corazón 100% lleno de Nahi. En vez de sangre circula puro amor por vos. Sin cura posible (ni ganas de curarlo).'
  }
};
