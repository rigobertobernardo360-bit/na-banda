import React from 'react';import {Composition} from 'remotion';import {Anuncio} from './Anuncio';import T from './tempo.json';
export const Raiz:React.FC=()=><Composition id="AChamada" component={Anuncio} width={1080} height={1920} fps={30} durationInFrames={Math.floor(T.dur*30)}/>;
