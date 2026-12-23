// Every text of the site, in Spanish and English. No DOM here, so the test
// suite can check that both languages have exactly the same keys.

export const STRINGS = {
  es: {
    meta: { title: 'Hotel Salnera · Recorre el hotel antes de reservar', description: 'Demostración: fachada interactiva, plano por plantas, recorridos en 3D por habitaciones y espacios comunes, y reserva de prueba.' },
    nav: { rooms: 'Habitaciones', spaces: 'Espacios', services: 'Servicios', location: 'Cómo llegar', reviews: 'Opiniones', faq: 'Preguntas', contact: 'Contacto', book: 'Pide habitación', lang: 'English', langCode: 'EN', menu: 'Menú', skip: 'Saltar al contenido' },
    hero: {
      kicker: 'San Agustín, Gran Canaria · hotel ficticio',
      title: 'Recorre el hotel antes de reservar',
      lead: 'Acércate al edificio, elige planta, entra en la habitación y pasea por ella. Luego decides.',
      scroll: 'Baja para acercarte',
      signTitle: 'Pide tu habitación',
      signText: 'Pulsa una planta del edificio',
      signTouch: 'Toca una planta del edificio',
      rail: 'Plantas del hotel',
    },
    level: { ground: 'Planta baja', groundSub: 'Recepción, restaurante, piscina, gimnasio y spa', floor: 'Planta {n}', floorSub: '{free} de {total} libres', short0: 'Baja' },
    sheet: {
      close: 'Cerrar', back: 'Volver al edificio', floors: 'Cambiar de planta',
      roomsTitle: 'Planta {n}', roomsLead: 'Pasa el ratón por una habitación para ver qué la distingue. Pulsa para entrar.',
      roomsLeadTouch: 'Toca una habitación para ver qué la distingue.',
      groundTitle: 'Planta baja', groundLead: 'Los espacios comunes. Entra en cualquiera y paséalo.',
      dates: 'Fechas de tu estancia', checkIn: 'Entrada', checkOut: 'Salida',
      sea: 'Mar', garden: 'Jardín', corridor: 'Pasillo', lift: 'Ascensor', stairs: 'Escalera',
      legendFree: 'Libre', legendTaken: 'Ocupada en esas fechas', legendYou: 'Reservada por ti',
      pick: 'Elige una habitación del plano', pickText: 'Verás su tipo, sus metros, lo que tiene y el precio de tus fechas.',
      free: 'Libre', taken: 'Ocupada en esas fechas', yours: 'Reservada por ti',
      enter: 'Entrar y pasear', bookIt: 'Reservar', from: 'desde', perNight: '/ noche', forStay: '{n} noches · {total}',
      badDates: 'Revisa las fechas: la salida va después de la entrada.',
      planLabel: 'Plano de la planta {n}', roomLabel: 'Habitación {id}, {type}, {state}',
      hours: 'Horario', visit: 'Pasear por aquí',
    },
    types: {
      standard: { name: 'Doble Confort', blurb: 'Dos camas juntas, dos sillones junto al ventanal, baño con ducha y terraza con vistas al mar.' },
      twin: { name: 'Estándar', blurb: 'La cama va en un rincón de rayas que sube hasta el techo. Tiene armario de roble, dos butacas y terraza sobre la piscina.' },
      superior: { name: 'Sénior', blurb: 'Un ventanal en ángulo llena de luz el dormitorio y se abre a una terraza con palmeras, casas blancas y mar.' },
      suite: { name: 'Suite Júnior', blurb: 'En la última planta. Dos camas juntas, una sala con butacas y una terraza larga frente a las casas de la loma.' },
    },
    features: {
      seaView: 'Vistas al mar', bedsTogether: 'Dos camas juntas', terrace: 'Terraza con mesa y sillas', twoArmchairs: 'Dos sillones',
      smartTv: 'Televisor', ensuiteBath: 'Baño propio con ducha', wifi: 'Wifi', poolView: 'Vistas a la piscina y al jardín', stripedAlcove: 'Rincón de rayas',
      wardrobe: 'Armario de roble', angledWindow: 'Ventanal en ángulo', stripedPanel: 'Panel de rayas marineras', lounge: 'Sala con butacas', longTerrace: 'Terraza larga',
      accessible: 'Adaptada, junto al ascensor', topFloor: 'Última planta',
    },
    facts: { size: '{n} m²', guests: 'Hasta {n} personas' },
    zones: {
      lobby: { name: 'Recepción y vestíbulo', blurb: 'Vestíbulo con lámparas de fibra trenzada, salón con bar y mesas de recepción.' },
      restaurant: { name: 'Restaurante', blurb: 'Tarima de madera, techo de cañizo y mesas puestas frente a la playa.' },
      pool: { name: 'Piscina', blurb: 'Agua turquesa con surtidor, mesas con sombrillas azules y un bar de tejado cónico.' },
      gym: { name: 'Gimnasio', blurb: 'Cintas de correr, elíptica, bici y mancuernas, con un ventanal al jardín.' },
      spa: { name: 'Spa', blurb: 'Piscina interior iluminada con hidromasaje, tumbonas con toallas y velas al anochecer.' },
    },
    tour: {
      close: 'Salir del paseo', hintTouch: 'Desliza hacia arriba para pasear',
      step: 'Parada {n} de {total}', failed: 'Este recorrido 3D no está disponible ahora mismo. Puedes salir y seguir mirando el hotel.',
      room: 'Habitación {id}', endRoom: 'Hasta aquí el paseo', endRoomText: '¿Te quedas con la {id}?', bookRoom: 'Reservar esta habitación',
      takenNote: 'Ocupada en tus fechas: puedes cambiarlas al reservar.',
      endZone: 'Hasta aquí el paseo', endZoneText: 'Elige ahora tu habitación.', pickRoom: 'Elegir habitación', again: 'Volver al principio',
      credit3d: 'Recreación 3D', walkLoading: 'Cargando el recorrido…', walkBar: 'Progreso del recorrido', walkGo: 'Ir a: {name}',
      walkHint: 'Baja con la rueda, o usa las flechas, para avanzar',
    },
    tours: {
      'room-standard': [
        ['Pasillo', 'Un pasillo tranquilo, con apliques marinos y puertas de roble.'],
        ['Baño', 'Lavabo amplio, luz natural y ducha con mampara de vidrio.'],
        ['Dormitorio', 'Dos camas juntas bajo un panel de rayas pintadas a mano.'],
        ['Rincón de lectura', 'Dos sillones junto al ventanal.'],
        ['Terraza', 'Terraza con vistas al jardín, la piscina y el mar.'],
      ],
      'room-twin': [
        ['Entrada', 'Habitación de muestra: la puerta 204 y, al fondo, las butacas.'],
        ['Baño', 'Lavabo, espejo y ducha con mampara.'],
        ['Rincón de rayas', 'Las rayas envuelven la cama, también por el techo.'],
        ['Butacas', 'Dos butacas, una lámpara y láminas de conchas.'],
        ['Terraza', 'La piscina, las palmeras y el mar tras la barandilla.'],
      ],
      'room-superior': [
        ['Entrada', 'Habitación de muestra: la puerta 501 y el ventanal al fondo.'],
        ['Baño', 'Lavabo, espejo y ducha con mampara.'],
        ['Dormitorio', 'La cama, junto al panel de rayas marineras.'],
        ['Ventanal', 'Un ventanal en ángulo hacia la terraza.'],
        ['Terraza', 'Palmeras, casas blancas y mar.'],
      ],
      'room-suite': [
        ['Entrada', 'Habitación de muestra: la puerta 305 y la sala al fondo.'],
        ['Baño', 'Lavabo, espejo y ducha con mampara.'],
        ['Dormitorio y sala', 'Dos camas juntas y una sala con butacas.'],
        ['Salida', 'La corredera se abre junto a las cortinas.'],
        ['Terraza larga', 'Suelo azul, mesa y una palmera ante las casas de la loma.'],
      ],
      'zone-lobby': [
        ['Vestíbulo', 'Una mesa azul tallada bajo lámparas de fibra trenzada.'],
        ['Salón', 'Escritorio, estanterías y el salón al fondo, con su bar.'],
        ['Espejos', 'Espejos de fibra y dos sillones de caña.'],
        ['Recepción', 'Mesas de madera, butacas petróleo y láminas de palma.'],
      ],
      'zone-restaurant': [
        ['La entrada', 'Tarima de madera y mesas puestas hasta el mar.'],
        ['La sala', 'Sillones de teca, techo de cañizo y barra de azulejo.'],
        ['Entre las mesas', 'Sillas de caña, plantas y lámparas trenzadas.'],
        ['El banco azul', 'Banco corrido con cojines, junto a las jardineras.'],
        ['La mesa del mar', 'La última mesa, frente a la playa.'],
      ],
      'zone-pool': [
        ['La piscina', 'Agua turquesa entre palmeras y buganvillas.'],
        ['El surtidor', 'Un surtidor remueve el agua.'],
        ['La terraza', 'Mesas y sombrillas azules junto al borde.'],
        ['El bar', 'Tejado cónico, taburetes rojos y el mar detrás.'],
      ],
      'zone-gym': [
        ['Entrada', 'Las máquinas, desde la puerta.'],
        ['Cintas', 'Dos cintas de correr frente al jardín.'],
        ['Elíptica y bici', 'Elíptica y bici reclinada entre palmeras.'],
        ['Mancuernas', 'Mancuernas, banco y toallas junto a la ventana.'],
        ['Jardín', 'El ventanal se abre al jardín tropical.'],
      ],
      'zone-spa': [
        ['Entrada', 'La piscina iluminada al fondo de la sala.'],
        ['Piscina', 'Agua azul entre piedra y velas.'],
        ['Hidromasaje', 'Burbujas junto al borde de piedra.'],
        ['Ventanal', 'Butacas y palmeras al anochecer.'],
        ['Tumbonas', 'Toallas, velas y el agua enfrente.'],
      ],
    },
    rooms: { title: 'Cuatro formas de dormir aquí', lead: 'Cada habitación se recorre en 3D, no en fotos: es una recreación hecha por código. Contamos solo lo que se ve en ella.', tour: 'Pasear por ella', plan: 'Verla en el plano', from: 'Desde {price} / noche' },
    spaces: { title: 'Espacios para no salir del hotel', lead: 'Se recorren igual que las habitaciones.', visit: 'Pasear por aquí' },
    services: {
      title: 'Lo que incluye tu estancia',
      items: [
        ['Wifi en todo el hotel', 'Sin claves por habitación ni límite de dispositivos.'],
        ['Desayuno buffet', '14 € por persona y noche. Se añade al reservar.'],
        ['Recepción 24 horas', 'Llegues a la hora que llegues, hay alguien.'],
        ['Aparcamiento', 'Cubierto, 12 € al día. Se pide en recepción.'],
        ['Habitaciones adaptadas', 'Una por planta, junto al ascensor.'],
        ['Consigna de equipaje', 'Gratis el día de llegada y el de salida.'],
      ],
      timesTitle: 'Horarios', checkIn: 'Entrada desde las {t}', checkOut: 'Salida hasta las {t}', breakfast: 'Desayuno de 07:30 a 10:30',
    },
    location: {
      title: 'Cómo llegar', lead: 'Hotel Salnera es ficticio, pero el edificio de la foto existe: está en la calle Los Jazmines, 25, en San Agustín (Gran Canaria). El mapa y las distancias son los de ese sitio.',
      items: [
        ['En avión', 'Aeropuerto de Gran Canaria (LPA): 27 km por carretera, unos 25 minutos en coche.'],
        ['En guagua', 'La parada más cercana es Clínica Roca, a unos 500 m a pie (6 o 7 minutos). En Gran Canaria no hay tren.'],
        ['En coche', 'Las Palmas de Gran Canaria (estación de San Telmo) queda a 47 km, unos 40 minutos. El faro de Maspalomas, a 11 km.'],
      ],
      source: 'Distancias por carretera y a pie calculadas con datos de OpenStreetMap (diciembre de 2026).',
      mapLabel: 'Mapa de Google Maps con la ubicación real del edificio, en San Agustín (Gran Canaria).',
      mapOpen: 'Abrir en Google Maps', mapLoad: 'Ver el mapa',
      mapNote: 'El mapa lo sirve Google y puede usar cookies. Solo se carga si lo pides.',
    },
    reviews: {
      title: 'Opiniones', note: 'Opiniones de ejemplo, inventadas para esta demostración.',
      items: [
        ['«Ver la habitación antes de reservar me quitó todas las dudas. Era tal cual.»', 'Marta, estancia de ejemplo'],
        ['«Pedimos una de la tercera planta al mar y elegimos el número nosotros.»', 'Íñigo, estancia de ejemplo'],
        ['«La piscina, a un ascensor de distancia. Los niños no querían irse.»', 'Lucía, estancia de ejemplo'],
      ],
    },
    faq: {
      title: 'Preguntas frecuentes',
      items: [
        ['¿Puedo elegir el número exacto de habitación?', 'Sí. Eliges planta en el edificio, habitación en el plano y reservas esa en concreto.'],
        ['¿Por qué una habitación sale como ocupada?', 'Porque ya tiene una reserva que coincide con tus fechas. Cambia las fechas o elige otra del plano.'],
        ['¿El precio cambia según el día?', 'Sí: temporada (baja, media y alta), viernes y sábados (+10 %) y planta (+2 % por planta). El desglose se ve antes de confirmar.'],
        ['¿Los precios incluyen el IVA?', 'Sí, el 10 % de IVA está incluido y se muestra aparte en el resumen.'],
        ['¿Se puede cancelar?', 'En esta demostración, sí: en «Mis reservas» puedes anular la tuya y la habitación vuelve a quedar libre.'],
        ['¿Esto es un hotel de verdad?', 'No. Hotel Salnera no existe: es un proyecto de programación. La foto de la fachada es real y está acreditada. Las habitaciones y los espacios comunes son recreaciones 3D hechas por código, tomando como referencia fotografías de hoteles reales.'],
      ],
    },
    cta: { title: 'Haz tu reserva ahora', lead: 'Elige planta y habitación en el edificio, o escríbenos y te ayudamos.', pick: 'Elegir en el edificio', mine: 'Mis reservas' },
    contact: {
      title: 'Contacta con nosotros', lead: 'Formulario de demostración: valida lo que escribes, pero no envía ni guarda nada.',
      name: 'Nombre', email: 'Correo electrónico', message: 'Mensaje', send: 'Enviar',
      ok: 'Todo correcto. En una web real, aquí se enviaría el mensaje; en esta demostración no ha salido nada de tu navegador.',
      errName: 'Escribe tu nombre.', errEmail: 'Escribe un correo válido.', errMessage: 'Cuéntanos algo (10 letras como mínimo).',
      phone: 'Teléfono', phoneValue: '900 000 000 (ficticio)', mail: 'Correo', mailValue: 'reservas@hotelsalnera.example',
    },
    booking: {
      title: 'Reservar la habitación {id}', close: 'Cerrar',
      checkIn: 'Entrada', checkOut: 'Salida', guests: 'Personas', breakfast: 'Añadir desayuno buffet ({price} por persona y noche)',
      name: 'Nombre y apellidos', email: 'Correo electrónico',
      summary: 'Resumen', nights: '{n} noches', night: '1 noche', room: 'Habitación', breakfastLine: 'Desayuno', total: 'Total', vat: 'IVA incluido (10 %): {v}',
      season: { low: 'temporada baja', mid: 'temporada media', high: 'temporada alta' }, weekend: 'fin de semana',
      confirm: 'Confirmar reserva', demo: 'Demostración: no se cobra nada y los datos solo se guardan en este navegador.',
      doneTitle: 'Reserva confirmada', doneText: 'Tu localizador es', doneNote: 'Guardada solo en este navegador. La habitación {id} sale ya como reservada por ti en el plano.',
      doneClose: 'Hecho', seeMine: 'Ver mis reservas',
      fix: 'Corrige esto para poder calcular el precio:',
    },
    errors: {
      'room.unknown': 'Esa habitación no existe.', 'checkIn.invalid': 'Indica la fecha de entrada.', 'checkOut.invalid': 'Indica la fecha de salida.',
      'checkIn.past': 'La entrada no puede ser anterior a hoy.', 'checkIn.tooFar': 'Solo se puede reservar con un año de antelación.',
      'checkOut.beforeCheckIn': 'La salida tiene que ser posterior a la entrada.', 'stay.tooLong': 'La estancia máxima es de 30 noches.',
      'room.taken': 'La habitación está ocupada en esas fechas. Cambia las fechas o elige otra.',
      'guests.invalid': 'Indica cuántas personas sois.', 'guests.overCapacity': 'Sois más personas de las que caben en esta habitación.',
      'name.invalid': 'Escribe tu nombre y apellidos.', 'email.invalid': 'Escribe un correo válido.',
    },
    mine: { title: 'Mis reservas', empty: 'Todavía no has hecho ninguna reserva en este navegador.', cancel: 'Anular', cancelled: 'Reserva anulada.', room: 'Habitación {id}', guests: '{n} pers.', close: 'Cerrar', breakfast: 'con desayuno' },
    footer: {
      note: 'Hotel Salnera es ficticio. Proyecto de programación de Rubén Tercero: no se reserva ni se cobra nada.',
      credits: 'Créditos de las imágenes', creditsText: 'Fachada: foto de IsaiahRogers en Wikimedia Commons, CC BY-SA 4.0, recortada y reducida. Habitaciones y espacios comunes: recreaciones 3D propias hechas con Blender y Python, tomando como referencia fotografías de hoteles reales, con algunas texturas, modelos y cielos CC0 de Poly Haven. Detalle y enlaces en CREDITS.md.',
      top: 'Volver arriba',
    },
    noscript: 'Esta demostración necesita JavaScript para mover la cámara y calcular la reserva.',
  },

  en: {
    meta: { title: 'Hotel Salnera · Walk through the hotel before you book', description: 'Demo: interactive facade, floor plans, 3D walkthroughs of the rooms and shared spaces, and a test booking.' },
    nav: { rooms: 'Rooms', spaces: 'Spaces', services: 'Services', location: 'Getting here', reviews: 'Reviews', faq: 'FAQ', contact: 'Contact', book: 'Pick a room', lang: 'Español', langCode: 'ES', menu: 'Menu', skip: 'Skip to content' },
    hero: {
      kicker: 'San Agustín, Gran Canaria · fictional hotel',
      title: 'Walk through the hotel before you book',
      lead: 'Move in on the building, choose a floor, step into the room and walk around it. Then decide.',
      scroll: 'Scroll to move closer',
      signTitle: 'Pick your room',
      signText: 'Click a floor on the building',
      signTouch: 'Tap a floor on the building',
      rail: 'Hotel floors',
    },
    level: { ground: 'Ground floor', groundSub: 'Reception, restaurant, pool, gym and spa', floor: 'Floor {n}', floorSub: '{free} of {total} free', short0: 'G' },
    sheet: {
      close: 'Close', back: 'Back to the building', floors: 'Change floor',
      roomsTitle: 'Floor {n}', roomsLead: 'Hover a room to see what sets it apart. Click to step in.',
      roomsLeadTouch: 'Tap a room to see what sets it apart.',
      groundTitle: 'Ground floor', groundLead: 'The shared spaces. Step into any of them and walk around.',
      dates: 'Your dates', checkIn: 'Check-in', checkOut: 'Check-out',
      sea: 'Sea', garden: 'Garden', corridor: 'Corridor', lift: 'Lift', stairs: 'Stairs',
      legendFree: 'Free', legendTaken: 'Taken on those dates', legendYou: 'Booked by you',
      pick: 'Choose a room on the plan', pickText: 'You will see its type, its size, what it has and the price for your dates.',
      free: 'Free', taken: 'Taken on those dates', yours: 'Booked by you',
      enter: 'Step in and walk', bookIt: 'Book', from: 'from', perNight: '/ night', forStay: '{n} nights · {total}',
      badDates: 'Check the dates: check-out comes after check-in.',
      planLabel: 'Plan of floor {n}', roomLabel: 'Room {id}, {type}, {state}',
      hours: 'Opening hours', visit: 'Walk around',
    },
    types: {
      standard: { name: 'Comfort Double', blurb: 'Two beds side by side, two armchairs by the big window, a bathroom with a shower and a terrace facing the sea.' },
      twin: { name: 'Standard', blurb: 'The bed sits in a striped alcove that runs up to the ceiling. It has an oak wardrobe, two armchairs and a terrace above the pool.' },
      superior: { name: 'Senior', blurb: 'An angled window fills the bedroom with light and opens onto a terrace with palms, white houses and the sea.' },
      suite: { name: 'Junior Suite', blurb: 'On the top floor. Two beds side by side, a lounge with armchairs and a long terrace facing the hillside houses.' },
    },
    features: {
      seaView: 'Sea view', bedsTogether: 'Two beds side by side', terrace: 'Terrace with table and chairs', twoArmchairs: 'Two armchairs',
      smartTv: 'Television', ensuiteBath: 'Own bathroom with shower', wifi: 'Wi-Fi', poolView: 'Pool and garden view', stripedAlcove: 'Striped alcove',
      wardrobe: 'Oak wardrobe', angledWindow: 'Angled window', stripedPanel: 'Nautical striped panel', lounge: 'Lounge with armchairs', longTerrace: 'Long terrace',
      accessible: 'Accessible, next to the lift', topFloor: 'Top floor',
    },
    facts: { size: '{n} m²', guests: 'Up to {n} guests' },
    zones: {
      lobby: { name: 'Reception and lobby', blurb: 'A lobby with woven pendant lamps, a lounge with a bar, and the reception desks.' },
      restaurant: { name: 'Restaurant', blurb: 'A wooden deck, a reed ceiling and tables laid facing the beach.' },
      pool: { name: 'Pool', blurb: 'Turquoise water with a fountain, tables with blue parasols and a bar with a conical roof.' },
      gym: { name: 'Gym', blurb: 'Treadmills, an elliptical, a bike and dumbbells, with a big window onto the garden.' },
      spa: { name: 'Spa', blurb: 'A lit indoor pool with hydromassage, loungers with towels, and candles at dusk.' },
    },
    tour: {
      close: 'Leave the walk', hintTouch: 'Swipe up to walk',
      step: 'Stop {n} of {total}', failed: 'This 3D walkthrough is not available right now. You can leave it and keep looking around the hotel.',
      room: 'Room {id}', endRoom: 'That is the whole walk', endRoomText: 'Will you take room {id}?', bookRoom: 'Book this room',
      takenNote: 'Taken on your dates: you can change them when booking.',
      endZone: 'That is the whole walk', endZoneText: 'Now choose your room.', pickRoom: 'Choose a room', again: 'Back to the start',
      credit3d: '3D rendering', walkLoading: 'Loading the walkthrough…', walkBar: 'Walkthrough progress', walkGo: 'Go to: {name}',
      walkHint: 'Scroll, or use the arrow keys, to move forward',
    },
    tours: {
      'room-standard': [
        ['Corridor', 'A quiet corridor with ship-style wall lights and oak doors.'],
        ['Bathroom', 'A wide basin, daylight and a glass-screened shower.'],
        ['Bedroom', 'Two beds side by side under a panel of hand-painted stripes.'],
        ['Reading corner', 'Two armchairs by the window.'],
        ['Terrace', 'A terrace over the garden, the pool and the sea.'],
      ],
      'room-twin': [
        ['Entrance', 'Show room: door 204, with the sitting area beyond.'],
        ['Bathroom', 'Basin, mirror and a glass-screened shower.'],
        ['Striped alcove', 'Stripes wrap the bed, ceiling included.'],
        ['Armchairs', 'Two armchairs, a lamp and shell prints.'],
        ['Terrace', 'The pool, the palms and the sea beyond the railing.'],
      ],
      'room-superior': [
        ['Entrance', 'Show room: door 501, with the window beyond.'],
        ['Bathroom', 'Basin, mirror and a glass-screened shower.'],
        ['Bedroom', 'The bed, against the nautical striped panel.'],
        ['Window', 'An angled window towards the terrace.'],
        ['Terrace', 'Palms, white houses and the sea.'],
      ],
      'room-suite': [
        ['Entrance', 'Show room: door 305 and the sitting area beyond.'],
        ['Bathroom', 'Basin, mirror and a glass-screened shower.'],
        ['Bedroom and lounge', 'Two beds side by side and a lounge with armchairs.'],
        ['Way out', 'The sliding door opens beside the curtains.'],
        ['Long terrace', 'Blue floor, a table and a palm facing the hillside houses.'],
      ],
      'zone-lobby': [
        ['Lobby', 'A carved blue table under woven pendant lamps.'],
        ['Lounge', 'A desk, bookshelves and the lounge beyond, with its bar.'],
        ['Mirrors', 'Fibre-framed mirrors and two cane armchairs.'],
        ['Reception', 'Wooden desks, teal chairs and palm prints.'],
      ],
      'zone-restaurant': [
        ['The entrance', 'Wooden deck and set tables, all the way to the sea.'],
        ['The dining room', 'Teak armchairs, a reed ceiling and a tiled bar.'],
        ['Among the tables', 'Cane chairs, plants and woven lamps.'],
        ['The blue bench', 'A long cushioned bench beside the planters.'],
        ['The sea table', 'The last table, facing the beach.'],
      ],
      'zone-pool': [
        ['The pool', 'Turquoise water among palms and bougainvillea.'],
        ['The fountain', 'A fountain stirs the water.'],
        ['The terrace', 'Tables and blue parasols by the edge.'],
        ['The pool bar', 'Conical roof, red stools and the sea behind.'],
      ],
      'zone-gym': [
        ['Entrance', 'The machines, seen from the door.'],
        ['Treadmills', 'Two treadmills facing the garden.'],
        ['Elliptical and bike', 'Elliptical and recumbent bike among the palms.'],
        ['Dumbbells', 'Dumbbells, bench and towels by the window.'],
        ['Garden', 'The window opens onto the tropical garden.'],
      ],
      'zone-spa': [
        ['Entrance', 'The lit pool across the room.'],
        ['Pool', 'Blue water between stone and candles.'],
        ['Hydromassage', 'Bubbles by the stone edge.'],
        ['Window', 'Armchairs and palms at dusk.'],
        ['Loungers', 'Towels, candles and the water ahead.'],
      ],
    },
    rooms: { title: 'Four ways to sleep here', lead: 'You walk through each room in 3D, not in photos: it is a recreation made with code. We only describe what it shows.', tour: 'Walk around it', plan: 'See it on the plan', from: 'From {price} / night' },
    spaces: { title: 'Spaces that keep you in the hotel', lead: 'You walk through them just like the rooms.', visit: 'Walk around' },
    services: {
      title: 'What your stay includes',
      items: [
        ['Wi-Fi across the hotel', 'No per-room passwords and no device limit.'],
        ['Buffet breakfast', '€14 per person per night. Add it when you book.'],
        ['24-hour reception', 'Whatever time you arrive, someone is there.'],
        ['Parking', 'Covered, €12 a day. Ask at reception.'],
        ['Accessible rooms', 'One on each floor, next to the lift.'],
        ['Luggage storage', 'Free on your arrival and departure days.'],
      ],
      timesTitle: 'Times', checkIn: 'Check-in from {t}', checkOut: 'Check-out until {t}', breakfast: 'Breakfast from 07:30 to 10:30',
    },
    location: {
      title: 'Getting here', lead: 'Hotel Salnera is fictional, but the building in the photo is real: it stands at Calle Los Jazmines 25, San Agustín (Gran Canaria). The map and the distances are the ones for that place.',
      items: [
        ['By plane', 'Gran Canaria Airport (LPA): 27 km by road, about 25 minutes by car.'],
        ['By bus', 'The nearest stop is Clínica Roca, about 500 m on foot (6 or 7 minutes). There are no trains on Gran Canaria.'],
        ['By car', 'Las Palmas de Gran Canaria (San Telmo bus station) is 47 km away, about 40 minutes. The Maspalomas lighthouse is 11 km away.'],
      ],
      source: 'Road and walking distances calculated from OpenStreetMap data (December 2026).',
      mapLabel: 'Google Maps showing the real location of the building, in San Agustín (Gran Canaria).',
      mapOpen: 'Open in Google Maps', mapLoad: 'Show the map',
      mapNote: 'The map comes from Google and may use cookies. It only loads if you ask for it.',
    },
    reviews: {
      title: 'Reviews', note: 'Sample reviews, made up for this demo.',
      items: [
        ['“Seeing the room before booking cleared every doubt. It was exactly that.”', 'Marta, sample stay'],
        ['“We asked for a third-floor room facing the sea and chose the number ourselves.”', 'Íñigo, sample stay'],
        ['“The pool is one lift ride away. The kids did not want to leave.”', 'Lucía, sample stay'],
      ],
    },
    faq: {
      title: 'Frequently asked questions',
      items: [
        ['Can I choose the exact room number?', 'Yes. You choose the floor on the building, the room on the plan, and you book that one.'],
        ['Why is a room shown as taken?', 'Because it already has a booking that overlaps your dates. Change the dates or choose another room on the plan.'],
        ['Does the price change by day?', 'Yes: season (low, mid and high), Fridays and Saturdays (+10%) and floor (+2% per floor). You see the breakdown before confirming.'],
        ['Do prices include VAT?', 'Yes, 10% VAT is included and shown separately in the summary.'],
        ['Can I cancel?', 'In this demo, yes: under “My bookings” you can cancel yours and the room becomes free again.'],
        ['Is this a real hotel?', 'No. Hotel Salnera does not exist: it is a programming project. The facade photo is real and credited. The rooms and shared spaces are 3D recreations made with code, using photographs of real hotels as a reference.'],
      ],
    },
    cta: { title: 'Book now', lead: 'Choose a floor and a room on the building, or write to us and we will help.', pick: 'Choose on the building', mine: 'My bookings' },
    contact: {
      title: 'Contact us', lead: 'Demo form: it checks what you type, but it sends and stores nothing.',
      name: 'Name', email: 'Email', message: 'Message', send: 'Send',
      ok: 'All good. On a real site the message would be sent here; in this demo nothing has left your browser.',
      errName: 'Enter your name.', errEmail: 'Enter a valid email.', errMessage: 'Tell us something (at least 10 letters).',
      phone: 'Phone', phoneValue: '900 000 000 (fictional)', mail: 'Email', mailValue: 'reservas@hotelsalnera.example',
    },
    booking: {
      title: 'Book room {id}', close: 'Close',
      checkIn: 'Check-in', checkOut: 'Check-out', guests: 'Guests', breakfast: 'Add buffet breakfast ({price} per person per night)',
      name: 'Full name', email: 'Email',
      summary: 'Summary', nights: '{n} nights', night: '1 night', room: 'Room', breakfastLine: 'Breakfast', total: 'Total', vat: 'VAT included (10%): {v}',
      season: { low: 'low season', mid: 'mid season', high: 'high season' }, weekend: 'weekend',
      confirm: 'Confirm booking', demo: 'Demo: nothing is charged and the data is stored only in this browser.',
      doneTitle: 'Booking confirmed', doneText: 'Your booking reference is', doneNote: 'Stored only in this browser. Room {id} now shows as booked by you on the plan.',
      doneClose: 'Done', seeMine: 'See my bookings',
      fix: 'Fix this to work out the price:',
    },
    errors: {
      'room.unknown': 'That room does not exist.', 'checkIn.invalid': 'Enter the check-in date.', 'checkOut.invalid': 'Enter the check-out date.',
      'checkIn.past': 'Check-in cannot be before today.', 'checkIn.tooFar': 'You can only book up to a year ahead.',
      'checkOut.beforeCheckIn': 'Check-out has to be after check-in.', 'stay.tooLong': 'The longest stay is 30 nights.',
      'room.taken': 'The room is taken on those dates. Change the dates or choose another one.',
      'guests.invalid': 'Enter how many guests.', 'guests.overCapacity': 'That is more guests than this room sleeps.',
      'name.invalid': 'Enter your full name.', 'email.invalid': 'Enter a valid email.',
    },
    mine: { title: 'My bookings', empty: 'You have not made any booking in this browser yet.', cancel: 'Cancel', cancelled: 'Booking cancelled.', room: 'Room {id}', guests: '{n} guests', close: 'Close', breakfast: 'with breakfast' },
    footer: {
      note: 'Hotel Salnera is fictional. A programming project by Rubén Tercero: nothing is booked or charged.',
      credits: 'Image credits', creditsText: 'Facade: photo by IsaiahRogers on Wikimedia Commons, CC BY-SA 4.0, cropped and resized. Rooms and shared spaces: own 3D recreations made with Blender and Python, using photographs of real hotels as a reference, with some CC0 textures, models and skies from Poly Haven. Details and links in CREDITS.md.',
      top: 'Back to top',
    },
    noscript: 'This demo needs JavaScript to move the camera and work out the booking.',
  },
};

export const LANGS = Object.keys(STRINGS);

/** Reads 'a.b.c' from a language; fills {placeholders}. Returns the key if missing. */
export function translate(lang, key, vars) {
  let node = STRINGS[lang];
  const parts = key.split('.');
  // Some leaves are flat keys that contain dots (errors['name.invalid']), so try the longest join first.
  for (let i = 0; i < parts.length && node !== undefined;) {
    let j = parts.length;
    while (j > i + 1 && node?.[parts.slice(i, j).join('.')] === undefined) j--;
    node = node?.[parts.slice(i, j).join('.')];
    i = j;
  }
  if (node === undefined) return key;
  if (typeof node !== 'string' || !vars) return node;
  return node.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? String(vars[name]) : match));
}

/** Every leaf key of a language, as 'a.b.c' (arrays count by index). */
export function keysOf(lang) {
  const out = [];
  const walk = (node, prefix) => {
    if (typeof node === 'string') { out.push(prefix); return; }
    for (const [k, v] of Object.entries(node)) walk(v, prefix ? `${prefix}.${k}` : k);
  };
  walk(STRINGS[lang], '');
  return out.sort();
}
