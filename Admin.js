/* ==========================================================================
   RK Enterprise (આર કે એન્ટરપ્રાઇઝ) - CMS & Admin Panel JavaScript
   વર્ઝન: 2.0 (RK Enterprise Edition - Local Storage & Sync Ready)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------------------------
    // 1. RK ENTERPRISE CONFIGURATION & CONSTANTS
    // ----------------------------------------------------------------------
    const RK_CONFIG = {
        brandName: 'RK Enterprise',
        brandNameGujarati: 'આર કે એન્ટરપ્રાઇઝ',
        storageKey: 'rk_enterprise_products',
        ordersStorageKey: 'rk_enterprise_orders',
        settingsStorageKey: 'rk_enterprise_cms_settings',
        defaultImageUrl: 'https://via.placeholder.com/300x300?text=RK+Enterprise',
        toastDurationMs: 3000,
        currencySymbol: '₹',
        locale: 'en-IN',
        allowedCategories: ['ALL', 'કડા', 'મૂર્તિ', 'ચેઈન', 'રિંગ', 'સેટ', 'અન્ય'],
        allowedMetals: ['જર્મન સિલ્વર', 'બ્રાસ', 'ગોલ્ડ પ્લેટેડ', 'સિલ્વર', 'અન્ય']
    };

    // ----------------------------------------------------------------------
    // 2. DOM ELEMENTS REFERENCES
    // ----------------------------------------------------------------------
    const productForm = document.getElementById('product-cms-form');
    const productTbody = document.getElementById('cms-product-tbody');
    const totalProductsEl = document.getElementById('stat-total-products');
    const silverCountEl = document.getElementById('stat-silver-count');
    const brassCountEl = document.getElementById('stat-brass-count');
    const inStockCountEl = document.getElementById('stat-instock-count');
    const listCountLabel = document.getElementById('list-count-label');
    const searchInput = document.getElementById('search-product-input');
    const filterCategory = document.getElementById('filter-category-select');
    const imagePreviewList = document.getElementById('image-preview-list');
    const imageUrlInput = document.getElementById('product-image-url');
    const imageFileInput = document.getElementById('product-images-file');
    const dropZone = document.getElementById('drop-zone');
    const cmsStatusDot = document.getElementById('cms-status-dot');
    const cmsStatusText = document.getElementById('cms-status-text');
    const syncBtn = document.getElementById('sync-cms-btn');
    const openCmsModalBtn = document.getElementById('open-cms-settings');
    const closeCmsModalBtn = document.getElementById('close-cms-modal');
    const cmsSettingsModal = document.getElementById('cms-settings-modal');
    const saveCmsConfigBtn = document.getElementById('save-cms-config-btn');

    // ----------------------------------------------------------------------
    // 3. INITIAL SAMPLE PRODUCTS FOR RK ENTERPRISE
    // ----------------------------------------------------------------------
    const defaultProducts = [
        {
            id: 'rk_prod_1',
            brand: 'RK Enterprise',
            name: 'ભરવાડના હેવી કડા - RK Enterprise',
            category: 'કડા',
            metal: 'જર્મન સિલ્વર',
            price: 3500,
            weight: '૨૫૦ ગ્રામ',
            description: 'RK Enterprise દ્વારા તૈયાર પરંપરાગત ડિઝાઇન વાળા મજબૂત અને આકર્ષક કડા.',
            imageUrl: 'https://images.unsplash.com/photo-1611591483245-28e3be1c2bb7?auto=format&fit=crop&w=500&q=80',
            inStock: true,
            createdAt: new Date().toISOString()
        },
        {
            id: 'rk_prod_2',
            brand: 'RK Enterprise',
            name: 'પંચમુખી હનુમાન મૂર્તિ - RK Enterprise',
            category: 'મૂર્તિ',
            metal: 'બ્રાસ',
            price: 2500,
            weight: '૫૦૦ ગ્રામ',
            description: 'RK Enterprise ની ખાસ બનાવટની આકર્ષક પંચમુખી બ્રાસ મૂર્તિ.',
            imageUrl: 'https://images.unsplash.com/photo-1599839575945-a9e5af0c3fae?auto=format&fit=crop&w=500&q=80',
            inStock: true,
            createdAt: new Date().toISOString()
        }
    ];

    // ----------------------------------------------------------------------
    // 4. STATE MANAGEMENT & STORAGE HELPERS
    // ----------------------------------------------------------------------
    function loadProductsFromStorage() {
        try {
            const raw = localStorage.getItem(RK_CONFIG.storageKey);
            if (!raw) {
                localStorage.setItem(RK_CONFIG.storageKey, JSON.stringify(defaultProducts));
                return [...defaultProducts];
            }
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [...defaultProducts];
        } catch (err) {
            console.error('[RK Enterprise CMS] પ્રોડક્ટ ડેટા લોડ કરવામાં ભૂલ:', err);
            return [...defaultProducts];
        }
    }

    function saveProductsToStorage(items) {
        try {
            localStorage.setItem(RK_CONFIG.storageKey, JSON.stringify(items));
            return true;
        } catch (err) {
            console.error('[RK Enterprise CMS] પ્રોડક્ટ ડેટા સેવ કરવામાં ભૂલ:', err);
            showToast('ડેટા સેવ કરવામાં સમસ્યા આવી છે (Storage full અથવા પ્રતિબંધ).', 'error');
            return false;
        }
    }

    function loadCmsSettings() {
        try {
            const raw = localStorage.getItem(RK_CONFIG.settingsStorageKey);
            return raw ? JSON.parse(raw) : {
                companyName: RK_CONFIG.brandName,
                companyNameGujarati: RK_CONFIG.brandNameGujarati,
                backendMode: 'local-storage',
                apiEndpoint: ''
            };
        } catch (err) {
            return {
                companyName: RK_CONFIG.brandName,
                companyNameGujarati: RK_CONFIG.brandNameGujarati,
                backendMode: 'local-storage',
                apiEndpoint: ''
            };
        }
    }

    function saveCmsSettings(settings) {
        try {
            localStorage.setItem(RK_CONFIG.settingsStorageKey, JSON.stringify(settings));
            return true;
        } catch (err) {
            console.error('[RK Enterprise CMS] સેટિંગ્સ સેવ કરવામાં ભૂલ:', err);
            return false;
        }
    }

    let products = loadProductsFromStorage();
    let cmsSettings = loadCmsSettings();

    // ----------------------------------------------------------------------
    // 5. INITIALIZATION & UI BOOTSTRAP
    // ----------------------------------------------------------------------
    updateCmsStatus('connected', `${RK_CONFIG.brandNameGujarati} CMS સક્રિય`);
    renderProducts(getFilteredProducts());
    updateStats(products);

    // ----------------------------------------------------------------------
    // 6. IMAGE UPLOAD & PREVIEW HANDLERS
    // ----------------------------------------------------------------------
    if (dropZone && imageFileInput) {
        dropZone.addEventListener('click', () => {
            imageFileInput.click();
        });

        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.classList.add('drag-over');
        });

        dropZone.addEventListener('dragleave', () => {
            dropZone.classList.remove('drag-over');
        });

        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.classList.remove('drag-over');
            if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                handleSelectedImageFile(e.dataTransfer.files[0]);
            }
        });

        imageFileInput.addEventListener('change', (e) => {
            const files = e.target.files;
            if (files && files.length > 0) {
                handleSelectedImageFile(files[0]);
            }
        });
    }

    function handleSelectedImageFile(file) {
        if (!file.type.startsWith('image/')) {
            showToast('કૃપા કરીને માત્ર માન્ય ફોટો ફાઈલ પસંદ કરો!', 'error');
            return;
        }

        const maxSizeBytes = 2 * 1024 * 1024; // 2MB limit for localStorage safety
        if (file.size > maxSizeBytes) {
            showToast('ફોટો 2MB કરતા નાનો હોવો જરૂરી છે.', 'error');
            return;
        }

        if (imagePreviewList) {
            imagePreviewList.innerHTML = '';
        }

        const reader = new FileReader();
        reader.onload = function (event) {
            const dataUrl = event.target.result;
            if (imageUrlInput) {
                imageUrlInput.value = dataUrl;
            }
            if (imagePreviewList) {
                const img = document.createElement('img');
                img.src = dataUrl;
                img.alt = `${RK_CONFIG.brandName} Product Preview`;
                img.className = 'preview-thumb';
                imagePreviewList.appendChild(img);
            }
            showToast(`${RK_CONFIG.brandNameGujarati}: ફોટો સફળતાપૂર્વક અપલોડ થયો!`);
        };
        reader.onerror = function () {
            showToast('ફોટો વાંચવામાં ભૂલ આવી છે.', 'error');
        };
        reader.readAsDataURL(file);
    }

    // ----------------------------------------------------------------------
    // 7. FORM SUBMISSION (CREATE & UPDATE PRODUCT)
    // ----------------------------------------------------------------------
    if (productForm) {
        productForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const idField = document.getElementById('product-id');
            const nameField = document.getElementById('product-name');
            const categoryField = document.getElementById('product-category');
            const metalField = document.getElementById('product-metal');
            const priceField = document.getElementById('product-price');
            const weightField = document.getElementById('product-weight');
            const descField = document.getElementById('product-description');
            const stockField = document.getElementById('product-stock');

            const productId = idField ? idField.value.trim() : '';
            const name = nameField ? nameField.value.trim() : '';
            const category = categoryField ? categoryField.value.trim() : '';
            const metal = metalField ? metalField.value.trim() : '';
            const price = priceField ? parseFloat(priceField.value) : NaN;
            const weight = weightField ? weightField.value.trim() : '';
            const description = descField ? descField.value.trim() : '';
            const imageUrl = (imageUrlInput && imageUrlInput.value.trim()) ? imageUrlInput.value.trim() : RK_CONFIG.defaultImageUrl;
            const inStock = stockField ? (stockField.value === 'true') : true;

            if (!name || !category || Number.isNaN(price) || price <= 0 || !description) {
                showToast('કૃપા કરીને તમામ જરૂરી માહિતી યોગ્ય રીતે ભરો!', 'error');
                return;
            }

            if (productId) {
                // Update Existing Product
                products = products.map((p) => {
                    if (p.id === productId) {
                        return {
                            ...p,
                            brand: RK_CONFIG.brandName,
                            name,
                            category,
                            metal,
                            price,
                            weight,
                            description,
                            imageUrl,
                            inStock,
                            updatedAt: new Date().toISOString()
                        };
                    }
                    return p;
                });

                showToast(`${RK_CONFIG.brandNameGujarati}: પ્રોડક્ટ સફળતાપૂર્વક અપડેટ થઈ ગઈ!`);
                resetFormModeLabels();
            } else {
                // Create New Product
                const newProduct = {
                    id: 'rk_prod_' + Date.now(),
                    brand: RK_CONFIG.brandName,
                    name,
                    category,
                    metal,
                    price,
                    weight,
                    description,
                    imageUrl,
                    inStock,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                };

                products.unshift(newProduct);
                showToast(`${RK_CONFIG.brandNameGujarati}: નવી પ્રોડક્ટ સફળતાપૂર્વક ઉમેરાઈ ગઈ!`);
            }

            saveAndRefresh();
            productForm.reset();
            if (idField) idField.value = '';
            if (imagePreviewList) imagePreviewList.innerHTML = '';
        });
    }

    function resetFormModeLabels() {
        const formTitleEl = document.getElementById('form-title');
        const editBadgeEl = document.getElementById('edit-mode-badge');
        if (formTitleEl) {
            formTitleEl.innerHTML = `➕ નવી પ્રોડક્ટ ઉમેરો (${RK_CONFIG.brandNameGujarati})`;
        }
        if (editBadgeEl) {
            editBadgeEl.innerText = 'નવી એન્ટ્રી';
        }
    }

    // ----------------------------------------------------------------------
    // 8. SAVE, FILTER, RENDER & DASHBOARD STATS
    // ----------------------------------------------------------------------
    function saveAndRefresh() {
        saveProductsToStorage(products);
        renderProducts(getFilteredProducts());
        updateStats(products);
    }

    function getFilteredProducts() {
        const query = (searchInput && searchInput.value) ? searchInput.value.toLowerCase().trim() : '';
        const selectedCategory = (filterCategory && filterCategory.value) ? filterCategory.value : 'ALL';

        return products.filter((p) => {
            const matchesCategory = selectedCategory === 'ALL' || p.category === selectedCategory;
            const matchesQuery = !query ||
                String(p.name || '').toLowerCase().includes(query) ||
                String(p.description || '').toLowerCase().includes(query) ||
                String(p.metal || '').toLowerCase().includes(query) ||
                String(p.category || '').toLowerCase().includes(query);
            return matchesCategory && matchesQuery;
        });
    }

    function escapeHtml(text) {
        return String(text || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function renderProducts(items) {
        if (!productTbody) return;
        productTbody.innerHTML = '';

        if (!items || items.length === 0) {
            productTbody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align:center; color:var(--text-muted); padding:20px;">
                        ${RK_CONFIG.brandNameGujarati} માટે કોઈ પ્રોડક્ટ ઉપલબ્ધ નથી.
                    </td>
                </tr>
            `;
            if (listCountLabel) listCountLabel.innerText = 'કુલ: 0';
            return;
        }

        if (listCountLabel) {
            listCountLabel.innerText = `કુલ: ${items.length}`;
        }

        items.forEach((p) => {
            const tr = document.createElement('tr');

            let badgeClass = 'badge-silver';
            if (p.metal === 'બ્રાસ') badgeClass = 'badge-brass';
            if (p.metal === 'ગોલ્ડ પ્લેટેડ') badgeClass = 'badge-gold';

            const safeName = escapeHtml(p.name);
// ----------------------------------------------------------------------
    // 8. SAVE, FILTER, RENDER & DASHBOARD STATS
    // ----------------------------------------------------------------------
    function saveAndRefresh() {
        saveProductsToStorage(products);
        renderProducts(getFilteredProducts());
        updateStats(products);
    }

    function getFilteredProducts() {
        const query = (searchInput && searchInput.value) ? searchInput.value.toLowerCase().trim() : '';
        const selectedCategory = (filterCategory && filterCategory.value) ? filterCategory.value : 'ALL';

        return products.filter((p) => {
            const matchesCategory = selectedCategory === 'ALL' || p.category === selectedCategory;
            const matchesQuery = !query ||
                String(p.name || '').toLowerCase().includes(query) ||
                String(p.description || '').toLowerCase().includes(query) ||
                String(p.metal || '').toLowerCase().includes(query) ||
                String(p.category || '').toLowerCase().includes(query);
            return matchesCategory && matchesQuery;
        });
    }

    function escapeHtml(text) {
        return String(text || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function renderProducts(items) {
        if (!productTbody) return;
        productTbody.innerHTML = '';

        if (!items || items.length === 0) {
            productTbody.innerHTML = `
                <tr>
                    <td colspan="5" style="text-align:center; color:var(--text-muted); padding:20px;">
                        ${RK_CONFIG.brandNameGujarati} માટે કોઈ પ્રોડક્ટ ઉપલબ્ધ નથી.
                    </td>
                </tr>
            `;
            if (listCountLabel) listCountLabel.innerText = 'કુલ: 0';
            return;
        }

        if (listCountLabel) {
            listCountLabel.innerText = `કુલ: ${items.length}`;
        }

        items.forEach((p) => {
            const tr = document.createElement('tr');

            let badgeClass = 'badge-silver';
            if (p.metal === 'બ્રાસ') badgeClass = 'badge-brass';
            if (p.metal === 'ગોલ્ડ પ્લેટેડ') badgeClass = 'badge-gold';

            const safeName = escapeHtml(p.name);
            const safeWeight = escapeHtml(p.weight || 'વજન ઉપલબ્ધ નથી');
            const safeMetal = escapeHtml(p.metal || '');
            const safeCategory = escapeHtml(p.category || '');
            const safeImg = escapeHtml(p.imageUrl || RK_CONFIG.defaultImageUrl);
            const formattedPrice = Number(p.price || 0).toLocaleString(RK_CONFIG.locale);

            tr.innerHTML = `
                <td><img src="${safeImg}" alt="${safeName}" class="td-img"></td>
                <td>
                    <strong>${safeName}</strong><br>
                    <small style="color:var(--text-muted);">${safeWeight}</small>
                </td>
                <td>
                    <span class="badge ${badgeClass}">${safeMetal}</span><br>
                    <small>${safeCategory}</small>
                </td>
                <td><strong>${RK_CONFIG.currencySymbol} ${formattedPrice}</strong></td>
                <td>
                    <div class="action-btns">
                        <button type="button" class="btn btn-outline btn-sm edit-btn" data-id="${escapeHtml(p.id)}" title="સુધારો">✏️</button>
                        <button type="button" class="btn btn-danger btn-sm delete-btn" data-id="${escapeHtml(p.id)}" title="કાઢી નાખો">🗑️</button>
                    </div>
                </td>
            `;
            productTbody.appendChild(tr);
        });

        document.querySelectorAll('.edit-btn').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                const targetId = e.currentTarget.dataset.id;
                editProduct(targetId);
            });
        });

        document.querySelectorAll('.delete-btn').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                const targetId = e.currentTarget.dataset.id;
                deleteProduct(targetId);
            });
        });
    }

    function editProduct(id) {
        const product = products.find((p) => p.id === id);
        if (!product) return;

        const idField = document.getElementById('product-id');
        const nameField = document.getElementById('product-name');
        const categoryField = document.getElementById('product-category');
        const metalField = document.getElementById('product-metal');
        const priceField = document.getElementById('product-price');
        const weightField = document.getElementById('product-weight');
        const descField = document.getElementById('product-description');
        const stockField = document.getElementById('product-stock');
        const formTitleEl = document.getElementById('form-title');
        const editBadgeEl = document.getElementById('edit-mode-badge');

        if (idField) idField.value = product.id;
        if (nameField) nameField.value = product.name;
        if (categoryField) categoryField.value = product.category;
        if (metalField) metalField.value = product.metal;
        if (priceField) priceField.value = product.price;
        if (weightField) weightField.value = product.weight || '';
        if (descField) descField.value = product.description;
        if (imageUrlInput) imageUrlInput.value = product.imageUrl || '';
        if (stockField) stockField.value = product.inStock ? 'true' : 'false';

        if (formTitleEl) {
            formTitleEl.innerHTML = `✏️ પ્રોડક્ટ સુધારો (${RK_CONFIG.brandNameGujarati})`;
        }
        if (editBadgeEl) {
            editBadgeEl.innerText = 'એડિટ મોડ';
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function deleteProduct(id) {
        if (!id) return;
        if (confirm(`${RK_CONFIG.brandNameGujarati}: શું તમે ખરેખર આ પ્રોડક્ટ ડિલીટ કરવા માંગો છો?`)) {
            products = products.filter((p) => p.id !== id);
            saveAndRefresh();
            showToast(`${RK_CONFIG.brandNameGujarati}: પ્રોડક્ટ ડિલીટ થઈ ગઈ.`, 'error');
        }
    }

    function updateStats(items) {
        const list = Array.isArray(items) ? items : [];
        if (totalProductsEl) totalProductsEl.innerText = list.length;
        if (silverCountEl) {
            silverCountEl.innerText = list.filter((p) => String(p.metal || '').includes('સિલ્વર')).length;
        }
        if (brassCountEl) {
            brassCountEl.innerText = list.filter((p) => p.metal === 'બ્રાસ' || p.category === 'મૂર્તિ').length;
        }
        if (inStockCountEl) {
            inStockCountEl.innerText = list.filter((p) => Boolean(p.inStock)).length;
        }
    }

    // ----------------------------------------------------------------------
    // 9. SEARCH, FILTER, STATUS & TOAST UTILITIES
    // ----------------------------------------------------------------------
    if (searchInput) {
        searchInput.addEventListener('input', () => {
            renderProducts(getFilteredProducts());
        });
    }

    if (filterCategory) {
        filterCategory.addEventListener('change', () => {
            renderProducts(getFilteredProducts());
        });
    }

    function updateCmsStatus(status, text) {
        if (cmsStatusDot) {
            if (status === 'connected') {
                cmsStatusDot.classList.add('connected');
            } else {
                cmsStatusDot.classList.remove('connected');
            }
        }
        if (cmsStatusText) {
            cmsStatusText.innerText = text;
        }
    }

    function showToast(message, type = 'success') {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.style.borderLeftColor = type === 'error' ? 'var(--danger-red)' : 'var(--gold-primary)';
        toast.innerText = message;
        container.appendChild(toast);

        setTimeout(() => {
            toast.remove();
        }, RK_CONFIG.toastDurationMs);
    }

    // ----------------------------------------------------------------------
    // 10. MODAL & SYNC CONTROLS FOR RK ENTERPRISE
    // ----------------------------------------------------------------------
    if (openCmsModalBtn && cmsSettingsModal) {
        openCmsModalBtn.addEventListener('click', () => {
            cmsSettingsModal.classList.add('active');
        });
    }

    if (closeCmsModalBtn && cmsSettingsModal) {
        closeCmsModalBtn.addEventListener('click', () => {
            cmsSettingsModal.classList.remove('active');
        });
    }

    if (saveCmsConfigBtn) {
        saveCmsConfigBtn.addEventListener('click', () => {
            cmsSettings = {
                ...cmsSettings,
                companyName: RK_CONFIG.brandName,
                companyNameGujarati: RK_CONFIG.brandNameGujarati
            };
            saveCmsSettings(cmsSettings);
            if (cmsSettingsModal) {
                cmsSettingsModal.classList.remove('active');
            }
            showToast(`${RK_CONFIG.brandNameGujarati} CMS સેટિંગ્સ સાચવવામાં આવ્યા!`);
        });
    }

    if (syncBtn) {
        syncBtn.addEventListener('click', () => {
            saveAndRefresh();
            showToast(`${RK_CONFIG.brandNameGujarati}: ડેટા સફળતાપૂર્વક સિંક થઈ ગયો છે!`);
        });
    }
});

// --------------------------------------------------------------------------
// 11. RK ENTERPRISE DEVELOPER NOTES & EXTENDED DOCUMENTATION
// --------------------------------------------------------------------------
/*
 * RK ENTERPRISE (આર કે એન્ટરપ્રાઇઝ) - CMS ARCHITECTURE NOTES
 * ------------------------------------------------------------
 * - Brand Identity: Strictly RK Enterprise / આર કે એન્ટરપ્રાઇઝ across all
 *   keys, labels, sample data, and messages.
 * - Storage Key: 'rk_enterprise_products' in browser localStorage.
 * - Future Integration: Connect this CRUD layer to Express REST API or
 *   Firebase Firestore so products and orders stay in sync across devices.
 */
