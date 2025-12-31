import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from './AuthContext';

// This token must match the one in `backend/server.js` and `useDocker.js`
const SECRET_TOKEN = 'a3b6d9f8-8c1e-4b7f-9d3c-6a2b8e1d4f7c';

function Carousel() {
  const { isAuthenticated, login } = useAuth(); // If AuthContext handles login for the whole app
  const [originalTranslationsData, setOriginalTranslationsData] = useState(null);
  const [currentEditLang, setCurrentEditLang] = useState('en');
  const [isLoading, setIsLoading] = useState(true); // <-- New loading state
  
  // Carousel state
  const [currentIndex, setCurrentIndex] = useState(0);
  const [cards, setCards] = useState([]); // This will hold our processed card data
  const totalCards = useMemo(() => cards.length, [cards]);

  // Login & Save Status
  const [loginError, setLoginError] = useState('');
  const [saveStatusMessage, setSaveStatusMessage] = useState('');

  // Modal state
  const [showDetailViewModal, setShowDetailViewModal] = useState(false);
  const [showServiceEditModal, setShowServiceEditModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null); // Holds object for VIEWING in the modal
  const [editingObject, setEditingObject] = useState(null); // Holds a DEEP COPY of the category or service for EDITING

  // State for Detail View Modal Change Tracking
  const [categoryPropertiesChanged, setCategoryPropertiesChanged] = useState(false);
  const [categoryServicesChanged, setCategoryServicesChanged] = useState(false);
  const [initialPropertyValues, setInitialPropertyValues] = useState({});

  // LibreTranslate System Control state
  const [libreTranslateStatus, setLibreTranslateStatus] = useState({ status: 'unknown', health: 'N/A', message: '' });
  const [isLibreTranslateActionInProgress, setIsLibreTranslateActionInProgress] = useState(false);

  // --- Utility Functions ---
  const updateLibreTranslateStatusDisplay = useCallback(async () => {
    if (!libreTranslateStatus) return; // Defensive check
    setLibreTranslateStatus(prev => ({ ...prev, message: 'Fetching status...' }));
    try {
      const response = await fetch('/api/libretranslate/full-status', {
        headers: {
          'Authorization': `Bearer ${SECRET_TOKEN}`
        }
      });
      const result = await response.json();
      if (response.ok) {
        setLibreTranslateStatus({
          status: result.status,
          health: result.health,
          message: `LibreTranslate Status: ${result.status.toUpperCase()} (${result.health ? result.health.toUpperCase() : 'N/A'}) - ${result.message || 'No additional message.'}`
        });
      } else {
        setLibreTranslateStatus({
          status: 'error',
          health: 'N/A',
          message: `Error fetching status: ${result.message || 'Unknown error.'}`
        });
      }
    } catch (error) {
      console.error('Error fetching LibreTranslate status:', error);
      setLibreTranslateStatus({
        status: 'error',
        health: 'N/A',
        message: `Network error: ${error.message}`
      });
    }
  }, [libreTranslateStatus]);

  const setProperty = useCallback((obj, path, value) => {
    const keys = path.split('.');
    let current = obj;
    for (let i = 0; i < keys.length; i++) {
      const key = keys[i];
      if (i === keys.length - 1) {
        current[key] = value;
      } else {
        if (!current[key]) {
          current[key] = isNaN(parseInt(keys[i + 1])) ? {} : [];
        }
        current = current[key];
      }
    }
  }, []);

  // Efficient handleChange for modals that updates a temporary editing state
  const handleEditChange = useCallback((path, value) => {
    setEditingObject(prev => {
      const newEditingObject = { ...prev };
      setProperty(newEditingObject, path, value);
      return newEditingObject;
    });
    setCategoryPropertiesChanged(true);
  }, [setProperty]);

  // Memoized component for form inputs to prevent re-renders on every keystroke
  const FormGroup = React.memo(function FormGroup({ path, labelText, value, type = 'text', onEdit }) {
    const handleChange = (e) => {
      const updatedValue = type === 'checkbox' ? e.target.checked : e.target.value;
      onEdit(path, updatedValue);
    };

    if (type === 'textarea') {
      return (
        <div className="form-group">
          <label>{labelText}</label>
          <textarea data-path={path} value={value || ''} onChange={handleChange} rows="4"></textarea>
        </div>
      );
    } else if (type === 'checkbox') {
      return (
        <div className="form-group">
          <input type="checkbox" data-path={path} checked={!!value} onChange={handleChange} />
          <label>{labelText}</label>
        </div>
      );
    } else {
      return (
        <div className="form-group">
          <label>{labelText}</label>
          <input type={type} data-path={path} value={value || ''} onChange={handleChange} />
        </div>
      );
    }
  });
  
  const handleLibreTranslateAction = useCallback(async (action) => {
    setIsLibreTranslateActionInProgress(true);
    setLibreTranslateStatus(prev => ({ ...prev, message: `${action}ing...` }));
    try {
      const response = await fetch(`/api/libretranslate/${action}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${SECRET_TOKEN}`,
          'Content-Type': 'application/json',
        },
      });
      const result = await response.json();
      if (response.ok && result.success) {
        setLibreTranslateStatus(prev => ({ ...prev, message: `LibreTranslate container is ${action}ing...` }));
      } else {
        setLibreTranslateStatus(prev => ({ ...prev, message: `Error ${action}ing LibreTranslate: ${result.message || 'Unknown error.'}`, status: 'error' }));
      }
    } catch (error) {
      console.error(`Error ${action}ing LibreTranslate:`, error);
      setLibreTranslateStatus(prev => ({ ...prev, message: `Network error or server unavailable: ${error.message}`, status: 'error' }));
    } finally {
      setIsLibreTranslateActionInProgress(false);
      await updateLibreTranslateStatusDisplay();
    }
  }, [updateLibreTranslateStatusDisplay]);

  const handleLoginSubmit = useCallback(async (e) => {
    e.preventDefault();
    const enteredPassword = e.target.password.value;
    setLoginError('');

    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password: enteredPassword }),
        });

        const result = await response.json();

        if (response.ok && result.success) {
            login(); // Call login from AuthContext
        } else {
            setLoginError(result.message || `Login failed. Status: ${response.status}. Please try again.`);
        }
    } catch (error) {
        console.error('Error during login fetch:', error);
        setLoginError('Network error or server unavailable. Is the local server running?');
    }
  }, [login]);

  const openDetailViewModal = useCallback((lang, catIndex) => {
    if (!originalTranslationsData?.serviceDetails?.[lang]?.[catIndex]) {
        console.error('openDetailViewModal: Invalid state.');
        return;
    }
    const category = originalTranslationsData.serviceDetails[lang][catIndex];
    // Set the object for viewing
    setSelectedCategory({ ...category, lang, catIndex });
    // Set a deep copy of the object for editing
    setEditingObject(JSON.parse(JSON.stringify(category)));
    setShowDetailViewModal(true);
    setCategoryPropertiesChanged(false);
    setCategoryServicesChanged(false);
  }, [originalTranslationsData]);

  const closeDetailViewModal = useCallback(() => {
    setShowDetailViewModal(false);
    setSelectedCategory(null);
    setEditingObject(null);
    
    // Re-render main UI if changes were made
    if (categoryPropertiesChanged || categoryServicesChanged) {
        if (originalTranslationsData) {
            const lang = currentEditLang;
            const serviceCategories = originalTranslationsData.serviceDetails[lang] || [];
            const processedCards = serviceCategories.map((category, catIndex) => ({
                id: `card-${catIndex}`,
                category_title: category.category_title,
                services: category.services,
                lang: lang,
                catIndex: catIndex,
            }));
            setCards(processedCards);
        }
    }
  }, [originalTranslationsData, currentEditLang, categoryPropertiesChanged, categoryServicesChanged]);

  const openServiceEditModal = useCallback((lang, catIndex, serviceIndex) => {
    if (!originalTranslationsData?.serviceDetails?.[lang]?.[catIndex]?.services?.[serviceIndex]) {
      console.error('openServiceEditModal: Invalid state.');
      return;
    }
    const service = originalTranslationsData.serviceDetails[lang][catIndex].services[serviceIndex];
    // Keep track of the original category context
    setSelectedCategory({ lang, catIndex }); 
    // Set a deep copy of the service for editing
    setEditingObject(JSON.parse(JSON.stringify({ ...service, serviceIndex })));
    setShowServiceEditModal(true);
  }, [originalTranslationsData]);

  const closeServiceEditModal = useCallback(() => {
    setShowServiceEditModal(false);
    setEditingObject(null);
    // Re-open detail view modal to refresh data if needed
    if (selectedCategory) {
      openDetailViewModal(selectedCategory.lang, selectedCategory.catIndex);
    }
  }, [selectedCategory, openDetailViewModal]);

  const addService = useCallback((lang, catIndex) => {
    const newServiceTemplate = {
      icon: "✨", h3: "New Service", subtitle: "Brief description",
      summary: "Short summary for card", badge: "", description: "Detailed description of the new service.",
      features: [], priceRanges: []
    };
    setOriginalTranslationsData(prevData => {
      const newData = JSON.parse(JSON.stringify(prevData));
      Object.keys(newData.serviceDetails).forEach(l => {
        if (!newData.serviceDetails[l][catIndex].services) {
          newData.serviceDetails[l][catIndex].services = [];
        }
        newData.serviceDetails[l][catIndex].services.push(JSON.parse(JSON.stringify(newServiceTemplate)));
      });
      return newData;
    });
    setCategoryServicesChanged(true);
    // Re-open the modal to show the newly added service
    if (showDetailViewModal) {
      openDetailViewModal(lang, catIndex);
    }
  }, [showDetailViewModal, openDetailViewModal]);

  const deleteService = useCallback((lang, catIndex, serviceIndex) => {
    setOriginalTranslationsData(prevData => {
      const newData = JSON.parse(JSON.stringify(prevData));
      Object.keys(newData.serviceDetails).forEach(l => {
        newData.serviceDetails[l][catIndex].services.splice(serviceIndex, 1);
      });
      return newData;
    });
    setCategoryServicesChanged(true);
    // Re-open the modal to show the changes
    if (showDetailViewModal) {
      openDetailViewModal(lang, catIndex);
    }
  }, [showDetailViewModal, openDetailViewModal]);

  const handleProposeTranslations = useCallback(async () => {
    if (!editingObject || !selectedCategory) return;
    const { lang, catIndex } = selectedCategory;

    if (lang !== 'en') {
      alert("Global edits must be made from English (EN). Please switch to the EN version to propose translations for all languages.");
      return;
    }
    
    const originalCategory = originalTranslationsData.serviceDetails[lang][catIndex];
    let changedPath = null;
    let newText = null;

    // Find the single changed property
    for (const key in editingObject) {
      if (key !== 'services' && editingObject[key] !== originalCategory[key]) {
        if (changedPath) {
          alert("Please propose changes for only one English field at a time.");
          return;
        }
        changedPath = `serviceDetails.${lang}.${catIndex}.${key}`;
        newText = editingObject[key];
      }
    }

    if (!changedPath) {
      alert("No changes detected on the current category to propose.");
      return;
    }
    
    // Once changes are confirmed, update the main state
    setOriginalTranslationsData(prevData => {
      const newData = JSON.parse(JSON.stringify(prevData));
      Object.keys(newData.serviceDetails).forEach(l => {
        // Here we apply all changes from editingObject to the EN version
        newData.serviceDetails['en'][catIndex] = { ...newData.serviceDetails['en'][catIndex], ...editingObject };
      });
      return newData;
    });

    const genericKey = changedPath.replace(`.${lang}.`, '.');
    console.log(`[PROPOSAL] Requesting translation for key: ${genericKey}`);
    
    try {
      const response = await fetch('/api/get_translation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key: genericKey, newText: newText, targetLanguages: ['fr', 'es']
        })
      });
      if (!response.ok) throw new Error('Failed to get translation proposals.');
      const result = await response.json();
      sessionStorage.setItem("translationProposal", JSON.stringify(result));
      window.location.href = "/admin-proposals.html";
    } catch (error) {
      console.error("Error getting translation proposals:", error);
      alert(`Error: ${error.message}`);
    }
  }, [editingObject, selectedCategory, originalTranslationsData]);

  const handleSaveAllChanges = useCallback(async () => {
    setSaveStatusMessage('Saving...');
    try {
      const response = await fetch('/api/translations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(originalTranslationsData),
      });
      if (!response.ok) {
          const errorResult = await response.json();
          throw new Error(errorResult.message || 'Server error occurred.');
      }
      setSaveStatusMessage('Successfully saved!');
    } catch (error) {
      console.error('Error saving changes:', error);
      setSaveStatusMessage(`Error: ${error.message}`);
    }
  }, [originalTranslationsData]);

  const addCategory = useCallback((lang) => {
    const newCategoryTemplate = {
      icon: "🆕", title: "New Category", subtitle: "New services available",
      description: "Description for the new category.", services: [], category_title: "New Category"
    };
    setOriginalTranslationsData(prevData => {
      const newData = JSON.parse(JSON.stringify(prevData));
      Object.keys(newData.serviceDetails).forEach(l => {
        newData.serviceDetails[l].push(JSON.parse(JSON.stringify(newCategoryTemplate)));
      });
      return newData;
    });
    const newCatIndex = originalTranslationsData.serviceDetails['en'].length;
    openDetailViewModal(lang, newCatIndex);
  }, [originalTranslationsData, openDetailViewModal]);

  const deleteCategory = useCallback((lang, catIndex) => {
    setOriginalTranslationsData(prevData => {
      const newData = JSON.parse(JSON.stringify(prevData));
      Object.keys(newData.serviceDetails).forEach(l => {
        newData.serviceDetails[l].splice(catIndex, 1);
      });
      return newData;
    });
    closeDetailViewModal();
  }, [closeDetailViewModal]);

  const handleServiceSave = useCallback(() => {
    if (!editingObject || !selectedCategory) return;
    const { lang, catIndex, serviceIndex } = editingObject;

    setOriginalTranslationsData(prevData => {
      const newData = JSON.parse(JSON.stringify(prevData));
      Object.keys(newData.serviceDetails).forEach(l => {
        const serviceToUpdate = { ...editingObject };
        delete serviceToUpdate.serviceIndex; // clean up temp property
        newData.serviceDetails[l][catIndex].services[serviceIndex] = serviceToUpdate;
      });
      return newData;
    });
    setCategoryServicesChanged(true);
    closeServiceEditModal();
  }, [editingObject, selectedCategory, closeServiceEditModal]);


  // --- Effects ---

  // Initial data fetch and app initialization
  useEffect(() => {
    const initializeApp = () => {
      setIsLoading(true);
      try {
        if (window.MaurinexTranslations) {
          setOriginalTranslationsData(window.MaurinexTranslations);
        } else {
          console.error('MaurinexTranslations object not found on window. Ensure translations/all.js is loaded.');
        }
      } catch (error) {
        console.error('Error initializing app with translation data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    initializeApp();
  }, []);

  // Effect to process originalTranslationsData into cards for display
  useEffect(() => {
    if (originalTranslationsData && originalTranslationsData.serviceDetails) {
      const lang = currentEditLang;
      const serviceCategories = originalTranslationsData.serviceDetails[lang] || [];
      
      const processedCards = serviceCategories.map((category, catIndex) => {
        return {
          id: `card-${catIndex}`,
          category_title: category.category_title,
          title: category.title,
          subtitle: category.subtitle,
          description: category.description,
          services: category.services,
          lang: lang,
          catIndex: catIndex,
        };
      });
      setCards(processedCards);
    }
  }, [originalTranslationsData, currentEditLang]);

  // Carousel navigation
  const nextCard = useCallback(() => {
    if (totalCards > 0) {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % totalCards);
    }
  }, [totalCards]);

  const prevCard = useCallback(() => {
    if (totalCards > 0) {
      setCurrentIndex((prevIndex) => (prevIndex - 1 + totalCards) % totalCards);
    }
  }, [totalCards]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Disable carousel navigation when modals are open
      if (showDetailViewModal || showServiceEditModal) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); prevCard(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); nextCard(); }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [showDetailViewModal, showServiceEditModal, prevCard, nextCard]);

  // LibreTranslate status update on mount and periodically
  useEffect(() => {
    // Defer the initial status check to prioritize content rendering
    const timer = setTimeout(() => {
      updateLibreTranslateStatusDisplay();
      const interval = setInterval(updateLibreTranslateStatusDisplay, 30000); // Update every 30 seconds
      return () => clearInterval(interval);
    }, 1000); // Delay by 1 second

    return () => clearTimeout(timer);
  }, [updateLibreTranslateStatusDisplay]);


  // Placeholder for rendering category cards
  const renderCategoryCards = () => {
    if (isLoading) {
      return <div className="text-white text-center p-8 text-xl">Loading Content...</div>;
    }

    if (!cards || cards.length === 0) {
      return (
        <p style={{ textAlign: 'center', marginTop: '2rem' }}>
          No service categories found. Add one!
        </p>
      );
    }

    // Determine which cards to render
    const cardsToRender = [];
    if (totalCards > 0) {
      // Always include the current card
      cardsToRender.push(cards[currentIndex]);

      // Include the previous card if it's different from the current
      const prevIndex = (currentIndex - 1 + totalCards) % totalCards;
      if (prevIndex !== currentIndex) {
        cardsToRender.push(cards[prevIndex]);
      }

      // Include the next card if it's different from the current
      const nextIndex = (currentIndex + 1) % totalCards;
      if (nextIndex !== currentIndex && nextIndex !== prevIndex) { // Ensure it's not the same as prev or current (for very small totalCards)
        cardsToRender.push(cards[nextIndex]);
      }
    }
    
    return (
      <>
        {cardsToRender.map((card) => {
          // Find the actual index of the card in the full `cards` array
          const originalIndex = cards.findIndex(c => c.id === card.id);
          return (
            <div
              key={card.id}
              className={`service-card ${
                originalIndex === currentIndex ? 'active' : ''
              } ${
                originalIndex === (currentIndex - 1 + totalCards) % totalCards ? 'prev' : ''
              } ${
                originalIndex === (currentIndex + 1) % totalCards ? 'next' : ''
              }`}
              onClick={() => openDetailViewModal(card.lang, card.catIndex)}
            >
              <div className="service-category">{card.category_title}</div>
              {card.services &&
                card.services.map((service, serviceIndex) => (
                  <div className="service-item" key={serviceIndex}>
                    <div className="service-title">{service.h3}</div>
                    <p>{service.summary}</p>
                  </div>
                ))}
            </div>
          );
        })}
      </>
    );
  };

  // The login form is a separate component or handled by AuthContext now, so it shouldn't be directly rendered here as a conditional
  // However, the dashboard.js file had this structure, so we adapt it.
  // We expect AuthContext to handle the actual login process and isAuthenticated to reflect its status.
  const renderLoginForm = () => (
    <div id="login-container" className="container">
      <h1>Admin Login</h1>
      <form id="login-form" onSubmit={handleLoginSubmit}>
        <label htmlFor="password">Password:</label>
        <input type="password" id="password" name="password" required />
        <p id="login-error" className="error-message">{loginError}</p>
        <button type="submit">Login</button>
      </form>
    </div>
  );

  return (
    <>
      {isAuthenticated ? (
        <div id="editor-container" className="admin-body">
          <main>
            <div className="cards-container">
              {renderCategoryCards()}
            </div>
            {/* Status messages moved below the cards */}
            <div className="status-messages-container">
              <div id="libretranslate-status-display" className="status-message" style={{ color: libreTranslateStatus.status === 'running' ? '#48bb78' : '#e53e3e' }}>
                LibreTranslate Status: {libreTranslateStatus.message}
              </div>
              <div id="save-status" className={`status-message ${saveStatusMessage ? '' : 'hidden'}`}>{saveStatusMessage}</div>
            </div>
          </main>

          <aside className="vertical-editor-controls">
            <h1>Content Editor</h1>
            <div className="admin-actions">
              <button id="add-category-button" className="action-button" onClick={() => addCategory(currentEditLang)}>Add New Category</button>
              
              <div className="system-control-group">
                <button 
                  id="start-libretranslate-button" 
                  className="action-button secondary" 
                  onClick={() => handleLibreTranslateAction('start')} 
                  disabled={isLibreTranslateActionInProgress}
                >
                  Start LibreTranslate
                </button>
                <button 
                  id="stop-libretranslate-button" 
                  className="action-button secondary" 
                  onClick={() => handleLibreTranslateAction('stop')} 
                  disabled={isLibreTranslateActionInProgress}
                >
                  Stop LibreTranslate
                </button>
                <button 
                  id="restart-libretranslate-button" 
                  className="action-button secondary" 
                  onClick={() => handleLibreTranslateAction('restart')} 
                  disabled={isLibreTranslateActionInProgress}
                >
                  Restart LibreTranslate
                </button>
                <button 
                  id="get-libretranslate-status-button" 
                  className="action-button secondary" 
                  onClick={updateLibreTranslateStatusDisplay} 
                  disabled={isLibreTranslateActionInProgress}
                >
                  Get LibreTranslate Status
                </button>
              </div>

              <button id="save-all-button" className="action-button save" onClick={handleSaveAllChanges}>Save All Changes</button>
            </div>
          </aside>
          
          {/* Modal for Detail View */}
          {showDetailViewModal && editingObject && (
            <>
              <div id="detail-view-backdrop" className="modal-backdrop active" onClick={closeDetailViewModal}></div>
              <div id="detail-view-modal" className="modal active">
                <div className="modal-header">
                  <h2 id="detail-view-title">Category Details: {editingObject.category_title}</h2>
                  <button id="detail-view-close-button" className="modal-close" onClick={closeDetailViewModal}>&times;</button>
                </div>
                <div id="detail-view-content" className="modal-content">
                  <div className="category-edit-section">
                    <h3>Category Properties</h3>
                    <FormGroup path="category_title" labelText="Card Title" value={editingObject.category_title} onEdit={handleEditChange} />
                    <FormGroup path="title" labelText="Detail Panel Title" value={editingObject.title} onEdit={handleEditChange} />
                    <FormGroup path="subtitle" labelText="Detail Panel Subtitle" value={editingObject.subtitle} type="textarea" onEdit={handleEditChange} />
                    <FormGroup path="description" labelText="Detail Panel Description" value={editingObject.description} type="textarea" onEdit={handleEditChange} />
                  </div>

                  <div className="admin-detail-cards-wrapper">
                    <h3>Services in this Category</h3>
                    {editingObject.services && editingObject.services.map((service, serviceIndex) => (
                      <article key={serviceIndex} className="detail-card admin-editable-card">
                        <div className="detail-card-header">
                          <div className="detail-icon">{service.icon || '🛠️'}</div>
                          <div className="detail-title-section">
                            <h3>{service.h3 || ''}</h3>
                            <div className="detail-subtitle">{service.subtitle || ''}</div>
                          </div>
                          {service.badge && <div className="detail-badge">{service.badge}</div>}
                        </div>
                        <p>{service.summary || ''}</p>
                        <div className="admin-detail-card-actions">
                          <button className="action-button admin-edit-button mobile-service-action-icon edit-service-action-icon" onClick={(e) => { e.stopPropagation(); openServiceEditModal(selectedCategory.lang, selectedCategory.catIndex, serviceIndex); }}></button>
                          <button className="action-button admin-delete-button mobile-service-action-icon delete-service-action-icon" onClick={(e) => { e.stopPropagation(); if (window.confirm('Are you sure you want to delete this service?')) { deleteService(selectedCategory.lang, selectedCategory.catIndex, serviceIndex); }}}></button>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
                <div className="modal-footer">
                  <button className="action-button gold mobile-float-icon add-service-icon" onClick={() => addService(selectedCategory.lang, selectedCategory.catIndex)}>Add Service</button>
                  <button className="action-button apply-properties-button gold mobile-float-icon apply-properties-icon" disabled={!categoryPropertiesChanged} onClick={handleProposeTranslations}>Propose Translations</button>
                  <button className="action-button delete mobile-float-icon delete-category-icon" onClick={() => { if (window.confirm('Are you sure you want to delete this category?')) { deleteCategory(selectedCategory.lang, selectedCategory.catIndex); } }}>Delete Category</button>
                </div>
              </div>
            </>
          )}
          
          {/* Modal for Editing a Single Service */}
          {showServiceEditModal && editingObject && (
            <>
              <div id="service-edit-backdrop" className="modal-backdrop active" onClick={closeServiceEditModal}></div>
              <div id="service-edit-modal" className="modal active">
                <div className="modal-header">
                  <h2 id="service-edit-title">Edit Service: {editingObject.h3}</h2>
                  <button id="service-edit-close-button" className="modal-close" onClick={closeServiceEditModal}>&times;</button>
                </div>
                <div id="service-edit-content" className="modal-content">
                  <FormGroup path="icon" labelText="Icon (e.g., 🎬)" value={editingObject.icon} onEdit={handleEditChange} />
                  <FormGroup path="h3" labelText="Service Title" value={editingObject.h3} onEdit={handleEditChange} />
                  <FormGroup path="subtitle" labelText="Subtitle" value={editingObject.subtitle} onEdit={handleEditChange} />
                  <FormGroup path="summary" labelText="Card Summary" value={editingObject.summary} type="textarea" onEdit={handleEditChange} />
                  <FormGroup path="badge" labelText="Badge (e.g., Popular)" value={editingObject.badge} onEdit={handleEditChange} />
                  <FormGroup path="description" labelText="Detail Description" value={editingObject.description} type="textarea" onEdit={handleEditChange} />
                  <FormGroup path="features" labelText="Features (comma-separated)" value={(editingObject.features || []).join(', ')} type="textarea" onEdit={handleEditChange} />
                  <FormGroup path="priceRanges" labelText="Price Ranges (one per line)" value={(editingObject.priceRanges || []).join('\n')} type="textarea" onEdit={handleEditChange} />
                </div>
                <div className="modal-footer">
                  <button id="service-delete-button" className="action-button delete" onClick={() => { if (window.confirm('Are you sure you want to delete this service?')) { deleteService(selectedCategory.lang, selectedCategory.catIndex, editingObject.serviceIndex); closeServiceEditModal(); } }}>Delete Service</button>
                  <button id="service-save-button" className="action-button save" onClick={handleServiceSave}>Apply Changes</button>
                </div>
              </div>
            </>
          )}
        </div>
      ) : (
        renderLoginForm()
      )}
    </>
  );
}

export default Carousel;
