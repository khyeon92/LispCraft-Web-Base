"use strict";

const lspFileLimit=4000000,lspTotalLimit=12000000,lspCountLimit=128,lspBytes=s=>new TextEncoder().encode(s).length;

let lspSources=[],lspCommands=new Set(),lspDialogs=new Map(),lspLibrary=new Map(),lspOwners=new Map(),lspBusy=false;

const sourceKey=f=>f.name.normalize('NFC').toLowerCase();

const personalLspKey='lispcraft-personal-lsp-local-v1';
