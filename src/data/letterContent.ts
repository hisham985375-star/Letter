export interface LetterParagraph {
  text: string;
  bold?: boolean;
  emojiSuffix?: string;
}

export const LETTER_GREETING = 'Dear Maaji,';

export const LETTER_PARAGRAPHS: LetterParagraph[] = [
  {
    text: "I'm so thankful to you🤍. And I'm genuinely happy that you noticed such a small gesture of mine and gave it so much value. I didn't do it purposely or with any expectations. Whenever I do something for you, I never expect anything in return because you're my sister. 🫠 Then why should I?"
  },
  {
    text: "You are one of the most comforting people at EDEX. Some people have a special power to heal others and make their surroundings happier. You have that, Maaji. You make the people around you happy, and you never intentionally try to hurt anyone. You care about everyone, as long as you're not having mood swings, right? 😂 Just kidding!"
  },
  {
    text: "I also want to say a special thank you because, before you came here, I was going through one of the worst phases of my life. I never told you about it. I didn't know how to solve my problems, and I felt completely stuck. The only person at EDEX who knew about that phase had become a stranger to me. I was emotionally broken, and I had started developing trust issues with women."
  },
  {
    text: 'But you changed all of that. You taught me that not everyone is the same and showed me what a genuine friendship can look like. In your own way, you helped me heal and taught me how to trust again.'
  },
  {
    text: 'I have always enjoyed listening to your stories, the way you narrate them, and especially your expressions. 😂'
  },
  {
    text: "We both have different perspectives on many things, but you have never made me feel that my perspective is wrong or that the way I think is incorrect. You always respect other people's opinions, even when they differ from yours. You taught me the importance of that. Even though you don't like arguments, you always know how to express your disagreements privately and respectfully."
  },
  {
    text: "I think I've told you this before, but I want to remind you that you have a genuinely kind heart, Maaji. It's a beautiful quality, and not everyone possesses it. Please keep that quality alive throughout your life. ❤️"
  },
  {
    text: "I know you're going through a lot of struggles, and sometimes you might not know how to deal with everything. That's okay. 😊 I pray that Allah makes everything easier for you and solves all your problems. I'll always keep you in my duas."
  },
  {
    text: "Whenever you're facing a problem, you can share it with me. I'm always here for you. Even if I'm busy, you can call me anytime. Sometimes I may not know how to solve your problems, but I know how to comfort you and make you feel that you're not alone."
  },
  {
    text: "Sometimes I think about adopting you as my sister, but the very next moment, I change my mind. 😂 And I know I irritate you a lot, but honestly, it's because I don't really know how to express my love and affection properly. That's just my way of showing it."
  },
  {
    text: "You're the reason we became friends with the Thondarav family, and I'm genuinely grateful for that. I want to keep this bond alive throughout your life, Maaji."
  },
  {
    text: "I honestly don't know how to express how thankful I am for everything. I'm just happy that you came into my life and became such a wonderful part of it."
  },
  {
    text: 'May Allah always bless you, protect you, and fill your life with happiness, peace, and endless blessings.',
    bold: true,
    emojiSuffix: ' ❤️'
  }
];

export const LETTER_SIGNOFF_LINE = 'With lots of love,';
export const LETTER_SIGNATURE = 'Hisham';

export interface MemoryPhoto {
  id: string;
  src: string;
  alt: string;
  caption: string;
  tilt: number;
}

export const FEATURED_LETTER_PHOTO: MemoryPhoto = {
  id: 'photo-featured',
  src: '/media/photos/memory-4.jpg',
  alt: 'Special memory with family and friends',
  caption: 'A bond to keep alive forever 🤍',
  tilt: -1.8
};

export const MEMORY_PHOTOS: MemoryPhoto[] = [
  {
    id: 'photo-1',
    src: '/media/photos/memory-1.jpg',
    alt: 'Cherished memory with Maaji',
    caption: 'Moments worth holding onto',
    tilt: -2.2
  },
  {
    id: 'photo-2',
    src: '/media/photos/memory-2.jpg',
    alt: 'Smiling together',
    caption: 'Little joys along the way',
    tilt: 1.8
  },
  {
    id: 'photo-3',
    src: '/media/photos/memory-3.jpg',
    alt: 'Warm memories together',
    caption: 'Stories, laughter & peace',
    tilt: -1.4
  },
  {
    id: 'photo-6',
    src: '/media/photos/memory-6.jpg',
    alt: 'Hilltop group memory',
    caption: 'Unforgettable days together',
    tilt: 1.6
  }
];

export interface MemoryVideo {
  id: string;
  src: string;
  title: string;
  subtitle: string;
}

export const MEMORY_VIDEOS: MemoryVideo[] = [
  {
    id: 'video-1',
    src: import.meta.env.VITE_VIDEO_1_URL || '/media/videos/video-1.mp4',
    title: 'Memory Reel I',
    subtitle: 'Tap play whenever you’re ready'
  },
  {
    id: 'video-2',
    src: import.meta.env.VITE_VIDEO_2_URL || '/media/videos/video-2.mp4',
    title: 'Memory Reel II',
    subtitle: 'Another little piece of our story'
  }
];

export interface VoiceNoteItem {
  id: string;
  src: string;
  title: string;
  subtitle: string;
}

export const VOICE_NOTES: VoiceNoteItem[] = [
  {
    id: 'voice-1',
    src: '/media/voice-note-1.ogg',
    title: 'Voice Note I',
    subtitle: 'A few words straight from the heart'
  },
  {
    id: 'voice-2',
    src: '/media/voice-note-2.ogg',
    title: 'Voice Note II',
    subtitle: 'A little more I wanted to tell you'
  }
];
