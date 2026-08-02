import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';

import { fetchProducts } from '@/api/products.js';
import { Button } from '@/components/ui/button.jsx';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog.jsx';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command.jsx';
import { categoryLabel, formatPrice } from '@/lib/format.js';

const DEBOUNCE_MS = 250;
const RESULT_LIMIT = 6;

/**
 * Buscador con resultados instantáneos.
 *
 * Dos detalles que importan:
 *  - Debounce de 250ms: sin él se dispara un request por tecla.
 *  - AbortController: cancela el request anterior, así una respuesta lenta de
 *    "rt" no puede pisar a la de "rtx 4070" y mostrar resultados viejos.
 *
 * Se compone Dialog + Command a mano en vez de usar CommandDialog porque hace
 * falta `shouldFilter={false}`: el filtrado lo hace la API, y el de cmdk
 * escondería resultados válidos que no matchean su heurística local.
 */
function SearchCommand() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef(null);

  // Atajo Ctrl/Cmd + K.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const term = query.trim();

    if (term.length < 2) {
      setResults([]);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    const timer = setTimeout(() => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      fetchProducts({ q: term, limit: RESULT_LIMIT }, { signal: controller.signal })
        .then(({ data }) => {
          setResults(data);
          setLoading(false);
        })
        .catch((err) => {
          if (err.name === 'AbortError') return;
          setResults([]);
          setLoading(false);
        });
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [query]);

  const goTo = (path) => {
    setOpen(false);
    setQuery('');
    navigate(path);
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="gap-2 text-muted-foreground sm:w-56 sm:justify-start"
      >
        <Search aria-hidden="true" />
        <span className="hidden sm:inline">Buscar componentes</span>
        <span className="sr-only sm:hidden">Buscar</span>
        <kbd className="ml-auto hidden rounded border bg-muted px-1.5 font-mono text-[10px] sm:inline">
          Ctrl K
        </kbd>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="overflow-hidden p-0 sm:max-w-xl">
          {/* Radix exige un título accesible aunque el diseño no lo muestre. */}
          <DialogTitle className="sr-only">Buscar productos</DialogTitle>

          <Command shouldFilter={false} className="rounded-none border-none">
            <CommandInput
              placeholder="Buscar por nombre, marca o descripción…"
              value={query}
              onValueChange={setQuery}
            />
            <CommandList>
              {query.trim().length < 2 ? (
                <div className="px-4 py-10 text-center text-sm text-muted-foreground">
                  Escribí al menos 2 caracteres para buscar.
                </div>
              ) : loading ? (
                <div className="space-y-2 p-4" aria-hidden="true">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-12 rounded-md bg-muted" />
                  ))}
                </div>
              ) : (
                <>
                  <CommandEmpty>No encontramos productos para esa búsqueda.</CommandEmpty>

                  {results.length > 0 && (
                    <CommandGroup heading="Productos">
                      {results.map((product) => {
                        const id = product.id || product._id;
                        return (
                          <CommandItem
                            key={id}
                            value={id}
                            onSelect={() => goTo(`/producto/${id}`)}
                            className="gap-3"
                          >
                            <img
                              src={product.image}
                              alt=""
                              loading="lazy"
                              decoding="async"
                              className="size-10 shrink-0 rounded bg-muted object-contain p-1"
                            />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate font-medium">{product.name}</span>
                              <span className="block text-xs text-muted-foreground">
                                {product.brand} · {categoryLabel(product.category)}
                              </span>
                            </span>
                            <span className="shrink-0 text-sm font-medium">
                              {formatPrice(product.price)}
                            </span>
                          </CommandItem>
                        );
                      })}

                      <CommandItem
                        value="ver-todos"
                        onSelect={() => goTo(`/catalogo?q=${encodeURIComponent(query.trim())}`)}
                        className="justify-center text-sm text-muted-foreground"
                      >
                        Ver todos los resultados de “{query.trim()}”
                      </CommandItem>
                    </CommandGroup>
                  )}
                </>
              )}
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default SearchCommand;
