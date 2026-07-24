import ProductList from './components/ProductList.jsx';

function App() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🖥️</span>
            <h1 className="text-xl font-bold text-slate-900">Tienda de PC</h1>
          </div>
          <p className="hidden text-sm text-slate-500 sm:block">
            Componentes: CPU · GPU · RAM · Motherboards · Fuentes · Gabinetes
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8">
        <h2 className="mb-6 text-2xl font-semibold text-slate-800">Catálogo</h2>
        <ProductList />
      </main>

      <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-400">
        Proyecto de portfolio · React + Express + MongoDB
      </footer>
    </div>
  );
}

export default App;
