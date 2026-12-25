<header className="relative z-30 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 py-2.5 bg-white/85 backdrop-blur-md border-b border-stone-200/80 shadow-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <TreeDeciduous className="w-4.5 h-4.5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-semibold tracking-tight text-stone-900 truncate">
              Family Tree
            </h1>
          </div>
          {treeState.people.length > 0 && (
            <span className="hidden md:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-stone-100 text-stone-600">
              {treeState.people.length}{' '}
              {treeState.people.length === 1 ? 'person' : 'people'} ·{' '}
              {treeState.relationships.length}{' '}
              {treeState.relationships.length === 1 ? 'link' : 'links'}
            </span>
          )}
        </div>

        {/* Search + Actions */}
        <div className={`flex flex-wrap items-center justify-end gap-2 ${treeState.people.length > 0 ? 'w-full sm:w-auto' : 'ml-auto'}`}>
          {treeState.people.length > 0 && (
            <div className="relative">
              <div className="flex items-center bg-stone-100/90 hover:bg-stone-100 focus-within:bg-white focus-within:ring-2 focus-within:ring-amber-400/50 rounded-xl px-2.5 py-1.5 border border-stone-200/70 transition-all">
                <Search className="w-4 h-4 text-stone-400 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  onFocus={() => setSearchOpen(true)}
                  placeholder="Search member..."
                  className="bg-transparent border-none outline-none text-xs sm:text-sm text-stone-800 placeholder:text-stone-400 pl-2 w-28 sm:w-44"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSearchOpen(false);
                    }}
                    className="text-stone-400 hover:text-stone-600 p-0.5"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {searchOpen && searchQuery.trim() !== '' && (
                <div className="absolute right-0 mt-1.5 w-60 bg-white rounded-xl shadow-lg border border-stone-200/90 py-1.5 z-50 max-h-60 overflow-y-auto">
                  {searchResults.length === 0 ? (
                    <div className="px-3 py-2 text-xs text-stone-500">
                      No matching family member
                    </div>
                  ) : (
                    searchResults.map((p) => {
                      const gen = layout.generations.get(p.id) ?? 0;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setSelectedPersonId(p.id);
                            focusNode(p.id);
                            setSearchOpen(false);
                          }}
                          className="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-amber-50/70 text-left transition-colors"
                        >
                          <PersonAvatar person={p} generation={gen} size="sm" />
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-medium text-stone-800 truncate">
                              {p.name}
                            </div>
                            <div className="text-[11px] text-stone-400">
                              Generation {gen + 1}
                            </div>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          )}

          <div className="relative">
            <button
              type="button"
              onClick={() => setShareMenuOpen((o) => !o)}
              title="Export or Share"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-white hover:bg-stone-100 border border-stone-200/90 text-stone-700 text-xs sm:text-sm font-medium shadow-xs transition-all cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              <span className="hidden sm:inline">Share</span>
            </button>
            {shareMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-52 bg-white rounded-2xl shadow-xl border border-stone-200/90 py-1.5 z-50">
                <button
                  type="button"
                  disabled={treeState.people.length === 0}
                  onClick={handleExportPdf}
                  className="w-full px-3.5 py-2 flex items-center gap-2.5 text-xs font-medium text-stone-700 hover:bg-rose-50/70 disabled:opacity-40 disabled:cursor-not-allowed text-left cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-rose-600" />
                  <span>Download PDF</span>
                </button>
                <button
                  type="button"
                  disabled={treeState.people.length === 0}
                  onClick={handleExportPng}
                  className="w-full px-3.5 py-2 flex items-center gap-2.5 text-xs font-medium text-stone-700 hover:bg-amber-50/70 disabled:opacity-40 disabled:cursor-not-allowed text-left cursor-pointer"
                >
                  <ImageIcon className="w-4 h-4 text-amber-600" />
                  <span>Download Image (PNG)</span>
                </button>
                {!isNative && (<button
                  type="button"
                  disabled={treeState.people.length === 0}
                  onClick={handleCopyShareLink}
                  className="w-full px-3.5 py-2 flex items-center gap-2.5 text-xs font-medium text-stone-700 hover:bg-sky-50/70 disabled:opacity-40 disabled:cursor-not-allowed text-left cursor-pointer"
                >
                  <Link2 className="w-4 h-4 text-sky-600" />
                  <span>Copy Shareable Link</span>
                </button>)}
                <div className="my-1 border-t border-stone-100" />
                <button
                  type="button"
                  disabled={treeState.people.length === 0}
                  onClick={handleExportJson}
                  className="w-full px-3.5 py-2 flex items-center gap-2.5 text-xs font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-40 disabled:cursor-not-allowed text-left cursor-pointer"
                >
                  <Download className="w-4 h-4 text-stone-500" />
                  <span>Export Backup (JSON)</span>
                </button>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportJson}
              className="hidden"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setShareMenuOpen(false);
              fileInputRef.current?.click();
            }}
            title="Import backup"
            aria-label="Import backup"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:py-2 rounded-xl bg-white hover:bg-stone-100 border border-stone-200/90 text-stone-700 text-xs sm:text-sm font-medium cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span className="hidden sm:inline">Import</span>
          </button>

        {treeState.people.length > 0 && (
          <button
            type="button"
            onClick={() => openAddModal('independent')}
            className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-stone-900 hover:bg-stone-800 active:scale-[0.98] text-white text-xs sm:text-sm font-medium shadow-xs transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Person</span>
          </button>
        )}

          {treeState.people.length > 0 && (
            <button
              type="button"
              onClick={() => setModal({ type: 'reset_confirm' })}
              title="Clear family tree"
              className="p-2 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
              aria-label="Clear family tree"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>