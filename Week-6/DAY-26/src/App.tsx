import { Header } from "./components/Header.tsx";
import { ProfileCard } from "./components/ProfileCard.tsx";
import { TechStackSection } from "./components/TechStackSection.tsx";
import { SprintFocusCard } from "./components/SprintFocusCard.tsx";

export function App() {
  return (
    <main className="app-container">
      <Header />
      <ProfileCard />
      <div className="two-col-grid">
        <TechStackSection />
        <SprintFocusCard />
      </div>
    </main>
  );
}

export default App;