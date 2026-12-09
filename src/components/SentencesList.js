import { React, useState } from 'react';
import Sentence from './Sentence';
import WorkText from './WorkText';
import { FiltersContent } from './FiltersPage';
import egg from '../assets/egg.png'
import cracked from '../assets/cracked.png'
import { track } from '../analytics';

const SentencesList = () => {
  const sentences = [
    { id: 'work', sentence: 'Writes code.', triggerWord: 'code', content:  <WorkText isOpen={false}/> },
    { id: 'filters', sentence: 'Makes filters.', triggerWord: 'filters', content: <FiltersContent inline />, contentClassName: 'content content-fullpage' }
  ];

  const [openStates, setOpenStates] = useState(Array(sentences.length).fill(false));
  const [isWorkTextOpen, setWorkTextOpen] = useState(false); 

  const toggleAll = () => {
    const areAllOpen = openStates.every(state => state);
    if (!areAllOpen) track('crack_egg');
    setOpenStates(Array(sentences.length).fill(!areAllOpen));
    setWorkTextOpen(!isWorkTextOpen); 
  };

  const toggleDropdown = index => {
    const opening = !openStates[index];
    const newOpenStates = Array(sentences.length).fill(false); 
    newOpenStates[index] = opening; 
    setOpenStates(newOpenStates);
    if (opening) track(`open_${sentences[index].id}`);
};

  return (
    <div className="sentences-list">
      {sentences.map((sentenceData, index) => (
        <Sentence
          key={index}
          {...sentenceData}
          isOpen={openStates[index]}
          toggleDropdown={() => toggleDropdown(index)}
          onActivate={sentenceData.onActivate}
          contentClassName={sentenceData.contentClassName}
          content={index === 0 ? <WorkText isOpen={isWorkTextOpen}/> : sentenceData.content}
        />
      ))}
      <img
        className='button'
        src={!openStates.every(state => state) ? egg : cracked}
        alt={'egg'}
        onClick={toggleAll}
      /> 
      </div>
  );
};

export default SentencesList;
