import { initAwardStack } from './award-stack.js?v=collection1';
import { initProjectDeck } from './project-deck.js?v=bake1';
import { initChapterReveal, initTitleReveal } from './chapter-reveal.js';
import { initFlight } from './flight.js?v=notice1';
import { initLoading } from './loading.js?v=belt2';
import { initMapInteractions } from './map-interactions.js?v=bake1';
import { initNavigation } from './navigation.js';
import { initProfileCard } from './profile-card.js';
import { initPersonality } from './personality.js';

import { initSceneLayout } from './scene-layout.js?v=bake1';
import { initPostOffice } from './post-office.js?v=isle2';

import { initResidents } from './residents.js?v=life7';
import { initIslandSound } from './island-sound.js?v=fire2';

import { initIslandTime } from './island-time.js?v=seasons4';

initResidents();
initIslandSound();
initSceneLayout();
initPostOffice();
initNavigation();
initChapterReveal();
initTitleReveal();
initMapInteractions();
initIslandTime();
initProfileCard();
initPersonality();
initProjectDeck();
initAwardStack();

const startFlight = initFlight();
initLoading(startFlight);
