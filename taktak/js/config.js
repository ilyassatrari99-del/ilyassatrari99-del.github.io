/* Products, colours, prices and key legends. Edit this file to change the shop. */
const SHOP = {
  name: 'Taktak',
  whatsapp: '',   // international format, digits only. Replace before going live.
  basePrice: 149,
  colourways: [
    { id: 'grenadine', name: 'Grenadine', page: '#ffb3c4', ink: '#4d0c22', panel: '#ff8fa8', letters: '#fff4ea', mods: '#f2607d', accent: '#ffc01f', case: '#d3213a' },
    { id: 'majorelle', name: 'Majorelle', page: '#3049ea', ink: '#ffffff', panel: '#1f33bf', letters: '#ffffff', mods: '#2136c9', accent: '#ffd12e', case: '#e9ecff' },
    { id: 'citron', name: 'Citron', page: '#ffd83d', ink: '#2a1a4a', panel: '#ffbf1f', letters: '#fffbea', mods: '#ff7d33', accent: '#3b2a78', case: '#3b2a78' },
    { id: 'nana', name: 'Nana', page: '#12684a', ink: '#f2ffe6', panel: '#0c5039', letters: '#f3faea', mods: '#3fae79', accent: '#ff93b5', case: '#d8ecc9' }
  ],
  cases: [
    { id: 'match', name: 'Matching', price: 0 }, { id: 'silver', name: 'Bare aluminium', price: 0, colour: '#cfd2d8', metal: 1 },
    { id: 'black', name: 'Black', price: 0, colour: '#26242b' }, { id: 'brass', name: 'Solid brass', price: 90, colour: '#d9a441', metal: 1 }
  ],
  // curve: finger force in grams at 0, 0.5, 1 ... 4 mm of travel
  switches: [
    { id: 'zit', name: 'Zit', kind: 'Smooth', price: 0, text: 'Named after olive oil. Nothing between the top and the bottom, and the quietest of the three.', curve: [30, 34, 38, 42, 46, 50, 54, 58, 62] },
    { id: 'semsem', name: 'Semsem', kind: 'Small bump', price: 0, text: 'A sesame seed under each key. You feel the letter register, the room does not.', curve: [30, 44, 62, 58, 45, 48, 53, 58, 64] },
    { id: 'louz', name: 'Louz', kind: 'Loud click', price: 10, text: 'Like cracking almonds. Wonderful at home, a declaration of war in an open office.', curve: [32, 48, 60, 72, 44, 46, 52, 58, 66] }
  ],
  paints: ['#ffffff', '#ff4d6d', '#ff8b2b', '#ffd12e', '#3fae79', '#36c2f0', '#3049ea', '#8c5bff', '#2a2530']
};

/* Rows of [event.code, QWERTY legend, width in key units, AZERTY legend]. A number alone is a gap. */
const LAYOUT = [
  [['Escape','esc'],['Digit1','1',1,'&'],['Digit2','2',1,'é'],['Digit3','3',1,'"'],['Digit4','4',1,"'"],['Digit5','5',1,'('],['Digit6','6',1,'-'],['Digit7','7',1,'è'],['Digit8','8',1,'_'],['Digit9','9',1,'ç'],['Digit0','0',1,'à'],['Minus','-',1,')'],['Equal','='],['Backspace','back',2]],
  [['Tab','tab',1.5],['KeyQ','Q',1,'A'],['KeyW','W',1,'Z'],['KeyE','E'],['KeyR','R'],['KeyT','T'],['KeyY','Y'],['KeyU','U'],['KeyI','I'],['KeyO','O'],['KeyP','P'],['BracketLeft','[',1,'^'],['BracketRight',']',1,'$'],['Backslash','\\',1.5,'*'],['Delete','del']],
  [['CapsLock','caps',1.75],['KeyA','A',1,'Q'],['KeyS','S'],['KeyD','D'],['KeyF','F'],['KeyG','G'],['KeyH','H'],['KeyJ','J'],['KeyK','K'],['KeyL','L'],['Semicolon',';',1,'M'],['Quote',"'",1,'ù'],['Enter','enter',2.25],['PageUp','pg up']],
  [['ShiftLeft','shift',2.25],['KeyZ','Z',1,'W'],['KeyX','X'],['KeyC','C'],['KeyV','V'],['KeyB','B'],['KeyN','N'],['KeyM','M',1,','],['Comma',',',1,';'],['Period','.',1,':'],['Slash','/',1,'!'],['ShiftRight','shift',1.75],['ArrowUp','↑'],['PageDown','pg dn']],
  [['ControlLeft','ctrl',1.25],['MetaLeft','cmd',1.25],['AltLeft','alt',1.25],['Space','',6.25],['AltRight','alt'],['Fn','fn'],['ControlRight','ctrl'],['ArrowLeft','←'],['ArrowDown','↓'],['ArrowRight','→']]
];
const IS_LETTER = /^(Key|Digit|Minus|Equal|Bracket|Semicolon|Quote|Comma|Period|Slash|Backslash|Space)/;
const IS_ACCENT = /^(Escape|Enter)$/;
