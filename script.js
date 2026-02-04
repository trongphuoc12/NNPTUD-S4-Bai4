const API_URL = 'https://api.escuelajs.co/api/v1/products';
let products = [];
let filteredProducts = [];
let currentPage = 1;
let rowsPerPage = 10;
let sortDir = { key: '', asc: true };

// Khởi tạo
async function init() {
    try {
        const res = await fetch(API_URL);
        products = await res.json();
        filteredProducts = [...products];
        renderTable();
    } catch (err) { console.error("Lỗi fetch:", err); }
}

// Render dữ liệu
function renderTable() {
    const start = (currentPage - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    const paginatedItems = filteredProducts.slice(start, end);
    
    const tbody = document.getElementById('productTable');
    tbody.innerHTML = paginatedItems.map(p => `
        <tr title="${p.description}" onclick="showDetail(${p.id})">
            <td>${p.id}</td>
            <td><img src="${p.images[0]}" class="product-img" onerror="this.src='https://placehold.co/50'"></td>
            <td>${p.title}</td>
            <td>${p.price}</td>
            <td>${p.category.name}</td>
            <td><button class="btn btn-sm btn-outline-info">Xem</button></td>
        </tr>
    `).join('');
    
    renderPagination();
}

// Tìm kiếm (onChanged/onInput)
document.getElementById('searchInput').addEventListener('input', (e) => {
    const text = e.target.value.toLowerCase();
    filteredProducts = products.filter(p => p.title.toLowerCase().includes(text));
    currentPage = 1;
    renderTable();
});

// Phân trang
function renderPagination() {
    const pageCount = Math.ceil(filteredProducts.length / rowsPerPage);
    const pagination = document.getElementById('pagination');
    pagination.innerHTML = '';
    
    for (let i = 1; i <= Math.min(pageCount, 10); i++) { // Giới hạn hiển thị 10 trang mẫu
        pagination.innerHTML += `
            <li class="page-item ${i === currentPage ? 'active' : ''}">
                <a class="page-link" href="#" onclick="changePage(${i})">${i}</a>
            </li>`;
    }
}

function changePage(page) {
    currentPage = page;
    renderTable();
}

document.getElementById('pageSize').addEventListener('change', (e) => {
    rowsPerPage = parseInt(e.target.value);
    currentPage = 1;
    renderTable();
});

// Sắp xếp
function sortData(key) {
    sortDir.asc = sortDir.key === key ? !sortDir.asc : true;
    sortDir.key = key;
    
    filteredProducts.sort((a, b) => {
        let valA = a[key], valB = b[key];
        if (typeof valA === 'string') return sortDir.asc ? valA.localeCompare(valB) : valB.localeCompare(valA);
        return sortDir.asc ? valA - valB : valB - valA;
    });
    renderTable();
}

// Export CSV
function exportCSV() {
    let csv = "ID,Title,Price,Category\n";
    const start = (currentPage - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    filteredProducts.slice(start, end).forEach(p => {
        csv += `${p.id},"${p.title}",${p.price},"${p.category.name}"\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'data.csv';
    a.click();
}

// Detail & Edit
async function showDetail(id) {
    const res = await fetch(`${API_URL}/${id}`);
    const p = await res.json();
    const body = document.getElementById('detailModalBody');
    body.innerHTML = `
        <input type="hidden" id="edit_id" value="${p.id}">
        <label>Tiêu đề:</label><input type="text" id="edit_title" class="form-control mb-2" value="${p.title}">
        <label>Giá:</label><input type="number" id="edit_price" class="form-control mb-2" value="${p.price}">
        <p><strong>Mô tả:</strong> ${p.description}</p>
    `;
    document.getElementById('btnUpdate').onclick = () => updateProduct(p.id);
    new bootstrap.Modal('#detailModal').show();
}

async function updateProduct(id) {
    const data = {
        title: document.getElementById('edit_title').value,
        price: parseInt(document.getElementById('edit_price').value)
    };
    await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(data)
    });
    alert('Cập nhật thành công!');
    init(); // Refresh data
}

// Create Product
async function createProduct() {
    const data = {
        title: document.getElementById('c_title').value,
        price: parseInt(document.getElementById('c_price').value),
        description: document.getElementById('c_desc').value,
        categoryId: 1,
        images: ["https://placeimg.com/640/480/any"]
    };
    await fetch(API_URL, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(data)
    });
    alert('Tạo mới thành công!');
    init();
}

init();