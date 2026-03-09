import { Routes, Route } from 'react-router-dom';
import Home from './components/Home';
import NotepadViewer from './components/NotepadViewer';
import NotepadEditor from './components/NotepadEditor';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/add" element={<NotepadEditor />} />
      <Route path="/:slug" element={<NotepadViewer />} />
    </Routes>
  );
}

export default App;
