import {staticFile,delayRender,continueRender,interpolate,Easing} from 'remotion';
export const COR={laranja:'#FF9A2E',turq:'#35E0CF',verm:'#FF4B3E',amar:'#FFD23F',branco:'#FFFFFF'};
const F:[string,string,string][]=[['Titan','titan-one-400.ttf','400'],['Rubik','rubik-500.ttf','500'],['Rubik','rubik-700.ttf','700'],['Rubik','rubik-800.ttf','800'],['Rubik','rubik-900.ttf','900'],['InstrSerif','instrument-serif-italic.ttf','400'],['Mao','caveat-700.ttf','700']];
if(typeof document!=='undefined'){const h=delayRender('fontes');Promise.all(F.map(([n,f,w])=>new FontFace(n,`url(${staticFile('fontes/'+f)})`,{weight:w}).load().then(x=>{(document.fonts as any).add(x)}))).then(()=>continueRender(h))}
export const sai=(f:number,a:number,b:number,x=0,y=1)=>interpolate(f,[a,b],[x,y],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.out(Easing.cubic)});
export const lin=(f:number,a:number,b:number,x=0,y=1)=>interpolate(f,[a,b],[x,y],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
export const kz=(n:number)=>Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.')+' Kz';
export const SOMBRA='0 4px 22px rgba(0,0,0,.75), 0 1px 3px rgba(0,0,0,.9)';
