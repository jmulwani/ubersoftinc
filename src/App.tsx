import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

const App = ({ notFound = false }: { notFound?: boolean }) => (notFound ? <NotFound /> : <Index />);

export default App;
