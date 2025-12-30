const { useState, useEffect, useMemo } = React;

// A single editable field
function EditableField({ field, isEditMode, onChange }) {
  const commonProps = {
    value: field.text,
    onChange: onChange,
    className: "bg-gray-800 border border-yellow-500 rounded-md px-2 py-1 w-full text-white",
    "aria-label": `Edit ${field.key.split('.').pop().replace(/([A-Z])/g, ' $1').toLowerCase()}`, // Generate a readable label
    placeholder: `Enter ${field.key.split('.').pop().replace(/([A-Z])/g, ' $1').toLowerCase()}`, // Placeholder text
    disabled: !isEditMode, // Disable if not in edit mode
  };

  if (isEditMode) {
    const isDescription = field.key.includes('desc');
    if (isDescription) {
      return (
        <textarea
          {...commonProps}
          className={`${commonProps.className} h-24 resize-y`}
        />
      );
    }
    return (
      <input
        type="text"
        {...commonProps}
      />
    );
  }
  return <div>{field.text}</div>;
}

// A single card in the carousel
function ServiceCard({
  cardData,
  index,
  currentIndex,
  totalCards,
  isEditMode,
  onFieldChange
}) {
  const [className, setClassName] = useState('service-card');

  useEffect(() => {
    let newClassName = 'service-card';
    if (index === currentIndex) {
      newClassName += ' active';
    } else if (index === (currentIndex - 1 + totalCards) % totalCards) {
      newClassName += ' prev';
    } else if (index === (currentIndex + 1) % totalCards) {
      newClassName += ' next';
    } else if (index < currentIndex) {
      newClassName += ' hidden';
    } else {
      newClassName += ' hidden-right';
    }
    setClassName(newClassName);
  }, [currentIndex, index, totalCards]);
  
  const handleCategoryChange = (e) => {
    onFieldChange(index, null, 'category', e.target.value);
  };

  return (
    <div className={className} data-index={index}>
      <div className="service-category">
        <EditableField field={cardData.category} isEditMode={isEditMode} onChange={handleCategoryChange} />
      </div>
      
      {cardData.services.map((service, serviceIndex) => (
        <div className="service-item" key={service.title.key}>
          <div className="service-title">
             <EditableField field={service.title} isEditMode={isEditMode} onChange={(e) => onFieldChange(index, serviceIndex, 'title', e.target.value)} />
          </div>
          <p className="service-desc">
             <EditableField field={service.description} isEditMode={isEditMode} onChange={(e) => onFieldChange(index, serviceIndex, 'description', e.target.value)} />
          </p>
        </div>
      ))}
    </div>
  );
}

// The main carousel component
function Carousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [cards, setCards] = useState([]);
  const [isEditMode, setEditMode] = useState(false);
  const totalCards = useMemo(() => cards.length, [cards]);

  // Load and process data from the global translations object
  useEffect(() => {
    const { translations, serviceDetails } = window.MaurinexTranslations || {};
    if (!translations || !serviceDetails) return;
    
    const details = serviceDetails['en'] || [];

    const processedCards = details.map((cardDetail, cardIndex) => {
        const categoryKey = `services.${cardIndex}.category`;
        const categoryField = {
            key: categoryKey,
            text: translations['en'][categoryKey] || cardDetail.category_title,
            original: { en: translations['en'][categoryKey], es: translations['es'][categoryKey], fr: translations['fr'][categoryKey] }
        };

        const serviceFields = (cardDetail.services || []).map((service, serviceIndex) => {
            const titleKey = `services.${cardIndex}.item${serviceIndex}.title`;
            const descKey = `services.${cardIndex}.item${serviceIndex}.desc`;
            return {
                title: {
                    key: titleKey,
                    text: translations['en'][titleKey] || service.h3,
                    original: { en: translations['en'][titleKey], es: translations['es'][titleKey], fr: translations['fr'][titleKey] }
                },
                description: {
                    key: descKey,
                    text: translations['en'][descKey] || service.summary,
                     original: { en: translations['en'][descKey], es: translations['es'][descKey], fr: translations['fr'][descKey] }
                }
            };
        });

        return { id: `card-${cardIndex}`, category: categoryField, services: serviceFields };
    });

    setCards(processedCards);
  }, []);

  const handleFieldChange = (cardIndex, serviceIndex, fieldName, newText) => {
    const newCards = [...cards];
    if (fieldName === 'category') {
        newCards[cardIndex].category.text = newText;
    } else {
        newCards[cardIndex].services[serviceIndex][fieldName].text = newText;
    }
    setCards(newCards);
  };
  
  const handleProposeChanges = () => {
    const currentCard = cards[currentIndex];
    if (!currentCard) {
      alert("No card selected."); // Defensive check
      return;
    }

    let proposal = null;

    // 1. Check Category Title (Highest Priority)
    if (currentCard.category.text !== currentCard.category.original.en) {
      proposal = {
        key: currentCard.category.key,
        old: currentCard.category.original,
        proposals: { en: currentCard.category.text }, // Only propose 'en' for now
        original: currentCard.category.text,
      };
    }

    // 2. Check Service Titles (Second Priority)
    if (!proposal) { // Only if no higher priority change was found
      for (const service of currentCard.services) {
        if (service.title.text !== service.title.original.en) {
          proposal = {
            key: service.title.key,
            old: service.title.original,
            proposals: { en: service.title.text }, // Only propose 'en' for now
            original: service.title.text,
          };
          break; // Found a change, prioritize this one
        }
      }
    }

    // 3. Check Service Descriptions (Lowest Priority)
    if (!proposal) { // Only if no higher priority change was found
      for (const service of currentCard.services) {
        if (service.description.text !== service.description.original.en) {
          proposal = {
            key: service.description.key,
            old: service.description.original,
            proposals: { en: service.description.text }, // Only propose 'en' for now
            original: service.description.text,
          };
          break; // Found a change, prioritize this one
        }
      }
    }

    if (proposal) {
      console.log("Creating proposal for:", proposal.key);
      sessionStorage.setItem('translationProposal', JSON.stringify(proposal));
      // Use a relative path to make the redirect robust
      window.location.href = '../Admin Proposal page/admin-proposals.html';
    } else {
      alert("No changes detected on the current card to propose.");
    }
  };

  const nextCard = () => {
    if (totalCards === 0) return;
    setCurrentIndex((prevIndex) => (prevIndex + 1) % totalCards);
  };

  const prevCard = () => {
    if (totalCards === 0) return;
    setCurrentIndex((prevIndex) => (prevIndex - 1 + totalCards) % totalCards);
  };
  
  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (isEditMode) return; // Don't navigate cards while typing
      if (e.key === 'ArrowLeft') { e.preventDefault(); prevCard(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); nextCard(); }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [totalCards, isEditMode]);


  return (
    <div>
        <div className="flex items-center justify-center mb-4 p-4 rounded-lg bg-gray-900/70 space-x-6">
            <div className="flex items-center space-x-2">
                <label htmlFor="editModeToggle" className="font-bold text-yellow-300">Edit Mode</label>
                <input 
                                    id="editModeToggle"
                                    type="checkbox" 
                                    checked={isEditMode}
                                    onChange={() => setEditMode(!isEditMode)}
                                    className="h-6 w-12 rounded-full appearance-none bg-gray-600 checked:bg-green-500 transition-colors duration-200 ease-in-out cursor-pointer relative toggle-checkbox-focus"
                                />            </div>
            {isEditMode && (
                 <button 
                    onClick={handleProposeChanges}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                >
                    Propose Changes
                </button>
            )}
        </div>
        <div className="cards-container">
          {cards.map((card, index) => (
            <ServiceCard
              key={card.id}
              cardData={card}
              index={index}
              currentIndex={currentIndex}
              totalCards={totalCards}
              isEditMode={isEditMode}
              onFieldChange={handleFieldChange}
            />
          ))}
        </div>
    </div>
  );
}