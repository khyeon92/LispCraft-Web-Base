"use strict";

const lispVariableRanges={CMDECHO:[0,1],OSMODE:[0,32767],ORTHOMODE:[0,1],SNAPMODE:[0,1],GRIDMODE:[0,1],PICKBOX:[0,50],APERTURE:[1,50],BACKGROUNDPLOT:[0,0],HIGHLIGHT:[0,1],PDMODE:[0,100]};

const validLispStyleFont=v=>typeof v==='string'&&(!v||/^[a-z0-9][a-z0-9_. -]{0,79}$/i.test(v));

const validLispStyleHeight=v=>Number.isFinite(v)&&v>=0&&v<=100000;

const validLispTextStyle=(font,big,height)=>validLispStyleFont(font)&&validLispStyleFont(big)&&validLispStyleHeight(height);
