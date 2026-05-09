/**
 * Sistema de Cartas Emocionales
 */

const lettersData = [
  {
    id: "l_thanks",
    title: "1. Carta de Agradecimiento",
    icon: "🙏",
    text: `Mamá,\n\nHoy quiero empezar por darte las gracias.\nGracias por cada comida caliente, por cada noche de desvelo, por cada consejo aunque a veces no quería escucharlo.\n\nGracias por enseñarme a ser la persona que soy. Todo lo bueno que hay en mí, es un reflejo de tu amor y de tu esfuerzo.\n\nTe amo con todo mi corazón.`
  },
  {
    id: "l_sacrifices",
    title: "2. Por tus Sacrificios",
    icon: "🌟",
    text: `Mi guerrera,\n\nSé que muchas veces pusiste mis sueños antes que los tuyos. Que dejaste cosas atrás para que yo pudiera ir adelante.\n\nHoy valoro cada lágrima escondida y cada sonrisa valiente que me mostraste para no preocuparme. No hay tesoro en el mundo que pague todo lo que has dado por nosotros.\n\nEres mi mayor heroína.`
  },
  {
    id: "l_love",
    title: "3. Por tu Amor",
    icon: "❤️",
    text: `Mamá hermosa,\n\nTu amor es el único refugio que siempre es seguro. No importa a dónde vaya, o qué edad tenga, siempre voy a necesitar tus abrazos.\n\nEse amor incondicional que me das, sin pedir nada a cambio, me ha enseñado a amar de verdad.\n\nGracias por amarme incluso en mis peores momentos.`
  },
  {
    id: "l_strength",
    title: "4. Por tu Fuerza",
    icon: "💪",
    text: `A la mujer más fuerte que conozco:\n\nHe visto cómo te levantas de las peores tormentas. He visto cómo sacas fuerzas de donde parece no haberlas.\n\nAdmiro tu resiliencia, tu capacidad para transformar el dolor en amor y tu sonrisa que ilumina hasta los días más grises.\n\nCuando crezco, quiero ser tan fuerte como tú.`
  },
  {
    id: "l_god",
    title: "5. Agradeciendo a Dios",
    icon: "✨",
    text: `Señor,\n\nHoy mi carta es para darte gracias a ti, Dios, por el inmenso privilegio de haberme dado a esta madre.\n\nGracias por su vida, por su salud y por su corazón. Te pido que la bendigas siempre, que la cuides como ella me ha cuidado a mí, y que me permitas tenerla a mi lado muchísimos años más.\n\nAmén.`
  },
  {
    id: "l_sad",
    title: "6. Para cuando estés triste",
    icon: "🕊",
    text: `Mami,\n\nSi estás leyendo esto y tienes ganas de llorar, quiero que respires profundo.\n\nQuiero que recuerdes que eres amada, inmensamente amada. Que tu tristeza es válida, pero también es pasajera. Que no estás sola, porque yo estoy aquí para ti, de la misma forma que tú siempre has estado para mí.\n\nTodo va a estar bien. Te abrazo con mi alma.`
  },
  {
    id: "l_remember",
    title: "7. Para recordar que te amo",
    icon: "💌",
    text: `¡Hola Mamá!\n\n¿Sabes qué? A veces el día a día, la rutina y el estrés hacen que olvidemos decir las cosas importantes.\n\nAsí que dejé esta carta aquí para que la abras cualquier día del año y recuerdes algo muy sencillo pero muy poderoso:\n\nTE AMO.\nMucho. Más de lo que las palabras pueden explicar.`
  },
  {
    id: "l_mothersday",
    title: "8. Feliz Día Mamá",
    icon: "🌹",
    text: `¡Feliz Día de las Madres!\n\nHoy celebramos la bendición de tenerte. Pero mi regalo no es solo para hoy. Esta página es para que construyamos nuestro álbum de vida juntos.\n\nGuarda tus recuerdos, tus fotos favoritas, esos días que no quieres olvidar.\n\nTe celebro hoy y todos los días de mi vida.\nCon amor eterno.`
  }
];

const LettersSystem = {
  renderGrid: function() {
    const grid = document.getElementById('letters-grid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    lettersData.forEach(letter => {
      const el = document.createElement('div');
      el.className = 'letter-envelope';
      el.onclick = () => this.openLetter(letter);
      
      el.innerHTML = `
        <div class="le-icon">${letter.icon}</div>
        <div class="le-title">${letter.title}</div>
        <div class="le-seal">💌</div>
      `;
      
      grid.appendChild(el);
    });
  },
  
  openLetter: function(letter) {
    const modal = document.getElementById('letter-modal');
    const content = document.getElementById('letter-content');
    
    content.innerHTML = `
      <div class="lm-icon" style="font-size: 3rem; text-align: center; margin-bottom: 1rem;">${letter.icon}</div>
      <h3 class="lm-title">${letter.title}</h3>
      <div class="lm-body">${letter.text}</div>
    `;
    
    modal.classList.remove('hidden');
    
    // Add simple closing event listener
    document.getElementById('btn-close-letter').onclick = () => {
      modal.classList.add('hidden');
    };
  }
};
