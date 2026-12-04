import type {Metadata} from 'next';
import LanguageLanding from "@/core/language-landing";
export const metadata:Metadata={title:'AGIR — Vîdyo dakêşe û amûrên zîrek',description:'Bi AGIR vîdyoyên giştî dakêşe, dengê MP3 bistîne û amûrên AI yên bijartî keşf bike.',alternates:{canonical:'https://agir.cloudzyro.app/ku'},openGraph:{title:'AGIR — Vîdyo, deng û amûrên zîrek',description:'Vîdyoyên giştî dakêşe û amûrên zîrek ên bijartî keşf bike.',url:'https://agir.cloudzyro.app/ku',images:[{url:'https://agir.cloudzyro.app/brand/agir-social-v1.jpg',width:1200,height:630,alt:'Nîşana AGIR'}]}};
export default function KurmanjiPage(){return <LanguageLanding lang="ku"/>}
