import type {Metadata} from 'next';
import LanguageLanding from "@/core/language-landing";
export const metadata:Metadata={title:'AGIR — Public video downloader & smart tools',description:'Download available public videos, extract MP3 audio and explore optional AI transcription and summaries with AGIR.',alternates:{canonical:'https://agir.cloudzyro.app/en'},openGraph:{title:'AGIR — Video, audio and smarter tools',description:'Download public videos, extract audio and explore optional smart tools.',url:'https://agir.cloudzyro.app/en',images:[{url:'https://agir.cloudzyro.app/brand/agir-social-v1.jpg',width:1200,height:630,alt:'AGIR flame identity'}]}};
export default function EnglishPage(){return <LanguageLanding lang="en"/>}
