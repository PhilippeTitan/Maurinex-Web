// Minimal entry that renders only the ControlCenter modal as the entire page
ReactDOM.createRoot(document.getElementById('root')).render(
  <ControlCenter
    showClose={false}
    status="RUNNING"
    lastCommand="docker-compose ps libretranslate"
    commandOutput="LibreTranslate container is running and healthy"
    onClose={() => { /* standalone: no-op */ }}
  />
);
