class Graph {
    constructor() {
        this.canvas = document.getElementById('canvas');
        this.matrixTable = document.getElementById('matrixTable');
        this.vertices = new Map();
        this.edges = new Map();
        this.nextId = 1;
        this.dragging = null;
        this.selectedVertex = null;
        this.offset = {x: 0, y: 0};
        this.createBtn = document.getElementById('createBtn');
        this.connectBtn = document.getElementById('connectBtn');
        this.deleteBtn = document.getElementById('deleteBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.checkBtn = document.getElementById('checkBtn');
        this.mode = 'create';
        
        this.createBtn.classList.add('active');
        
        // Обработчики событий
        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        document.addEventListener('mouseup', () => this.handleMouseUp());
        
        this.createBtn.addEventListener('click', () => {
            this.setMode('create');
        });
        
        this.connectBtn.addEventListener('click', () => {
            this.setMode('connect');
        });
        
        this.deleteBtn.addEventListener('click', () => {
            this.setMode('delete');
        });
        
        this.clearBtn.addEventListener('click', () => {
            this.clearGraph();
        });
        
        this.checkBtn.addEventListener('click', () => {
            this.checkSolution();
        });
    }

    setMode(mode) {
        this.mode = mode;
        this.createBtn.classList.toggle('active', mode === 'create');
        this.connectBtn.classList.toggle('active', mode === 'connect');
        this.deleteBtn.classList.toggle('active', mode === 'delete');
        
        // Снимаем выделение при смене режима
        this.unselectVertex();
        this.unhighlightEdges();
    }

    handleMouseDown(e) {
        const target = e.target;
        
        if (target === this.canvas) {
            if (this.mode === 'create' && e.button === 0) {
                this.createVertex(e.clientX, e.clientY);
            }
        } else if (target.classList.contains('vertex')) {
            const vertexId = parseInt(target.dataset.vertexId);
            
            if (this.mode === 'create') {
                if (e.button === 0) {
                    this.startDrag(target, e.clientX, e.clientY);
                } else if (e.button === 2) {
                    this.removeVertex(vertexId);
                }
            } else if (this.mode === 'connect' && e.button === 0) {
                if (this.selectedVertex === null) {
                    this.selectVertex(vertexId);
                } else if (this.selectedVertex === vertexId) {
                    this.unselectVertex();
                } else {
                    this.connectVertices(this.selectedVertex, vertexId);
                    this.unselectVertex();
                }
            } else if (this.mode === 'delete' && e.button === 0) {
                this.removeVertex(vertexId);
            }
        } else if (target.classList.contains('edge')) {
            if (e.button === 2 || this.mode === 'delete') {
                this.removeEdge(target);
                if (e.button === 2) e.preventDefault();
            }
        }
    }

    handleMouseMove(e) {
        if (this.dragging) {
            const x = e.clientX - this.offset.x;
            const y = e.clientY - this.offset.y;
            
            this.dragging.style.left = x + 'px';
            this.dragging.style.top = y + 'px';
            
            this.updateVertexConnections(parseInt(this.dragging.dataset.vertexId));
        } else {
            this.highlightEdgeUnderCursor(e.clientX, e.clientY);
        }
    }

    handleMouseUp() {
        if (this.dragging) {
            this.dragging = null;
        } else if (this.mode === 'delete') {
            this.removeHighlightedEdge();
        }
    }

    createVertex(x, y) {
        const vertex = document.createElement('div');
        vertex.className = 'vertex';
        vertex.textContent = this.nextId;
        vertex.dataset.vertexId = this.nextId;
        
        vertex.style.left = (x - 20) + 'px';
        vertex.style.top = (y - 20) + 'px';

        this.vertices.set(this.nextId, vertex);
        this.canvas.appendChild(vertex);
        this.nextId++;
        this.updateMatrix();
    }

    startDrag(vertex, clientX, clientY) {
        this.dragging = vertex;
        const rect = vertex.getBoundingClientRect();
        this.offset.x = clientX - rect.left;
        this.offset.y = clientY - rect.top;
    }

    removeVertex(vertexId) {
        const vertex = this.vertices.get(vertexId);
        if (!vertex) return;
        
        // Удаляем все соединения с этой вершиной
        this.removeVertexConnections(vertexId);
        
        // Если удаляемая вершина была выделена - снимаем выделение
        if (this.selectedVertex === vertexId) {
            this.unselectVertex();
        }
        
        // Удаляем из Map и DOM
        this.vertices.delete(vertexId);
        this.canvas.removeChild(vertex);
        this.updateMatrix();
    }

    selectVertex(vertexId) {
        this.unselectVertex();
        this.selectedVertex = vertexId;
        const vertex = this.vertices.get(vertexId);
        if (vertex) {
            vertex.classList.add('selected');
        }
    }

    unselectVertex() {
        if (this.selectedVertex !== null) {
            const vertex = this.vertices.get(this.selectedVertex);
            if (vertex) {
                vertex.classList.remove('selected');
            }
            this.selectedVertex = null;
        }
    }

    connectVertices(vertexId1, vertexId2) {
        // Проверяем, нет ли уже такого соединения
        const edgeKey = `${Math.min(vertexId1, vertexId2)}-${Math.max(vertexId1, vertexId2)}`;
        
        if (this.edges.has(edgeKey)) {
            return; // Соединение уже существует
        }
        
        // Создаем визуальное соединение
        const edge = document.createElement('div');
        edge.className = 'edge';
        this.edges.set(edgeKey, edge);
        this.canvas.appendChild(edge);
        
        // Обновляем положение соединения
        this.updateEdgePosition(vertexId1, vertexId2, edge);
        this.updateMatrix();
        
        edge.addEventListener('contextmenu', (e) => {
            e.preventDefault();
        });
    }

    updateEdgePosition(vertexId1, vertexId2, edge) {
        const v1 = this.vertices.get(vertexId1);
        const v2 = this.vertices.get(vertexId2);
        
        if (!v1 || !v2) return;
        
        const rect1 = v1.getBoundingClientRect();
        const rect2 = v2.getBoundingClientRect();
        
        const x1 = rect1.left + 20;
        const y1 = rect1.top + 20;
        const x2 = rect2.left + 20;
        const y2 = rect2.top + 20;
        
        const dx = x2 - x1;
        const dy = y2 - y1;
        const length = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx) * 180 / Math.PI;
        
        edge.style.width = length + 'px';
        edge.style.left = x1 + 'px';
        edge.style.top = y1 + 'px';
        edge.style.transform = `rotate(${angle}deg)`;
    }

    updateVertexConnections(vertexId) {
        for (const [edgeKey, edge] of this.edges) {
            const [id1, id2] = edgeKey.split('-').map(Number);
            if (id1 === vertexId || id2 === vertexId) {
                this.updateEdgePosition(id1, id2, edge);
            }
        }
    }

    removeVertexConnections(vertexId) {
        const edgesToRemove = [];
        
        for (const [edgeKey, edge] of this.edges) {
            const [id1, id2] = edgeKey.split('-').map(Number);
            if (id1 === vertexId || id2 === vertexId) {
                edgesToRemove.push(edgeKey);
                this.canvas.removeChild(edge);
            }
        }
        
        edgesToRemove.forEach(key => this.edges.delete(key));
    }
    
    highlightEdgeUnderCursor(x, y) {
        this.unhighlightEdges();
        
        for (const [edgeKey, edge] of this.edges) {
            if (this.isPointNearLine(x, y, edge)) {
                edge.classList.add('highlighted');
                return;
            }
        }
    }
    
    isPointNearLine(px, py, edge) {
        const rect = edge.getBoundingClientRect();
        const angle = parseFloat(edge.style.transform.replace('rotate(', '').replace('deg)', ''));
        const length = parseFloat(edge.style.width);
        
        const x1 = rect.left;
        const y1 = rect.top;
        const x2 = x1 + length * Math.cos(angle * Math.PI / 180);
        const y2 = y1 + length * Math.sin(angle * Math.PI / 180);
        
        const A = px - x1;
        const B = py - y1;
        const C = x2 - x1;
        const D = y2 - y1;
        
        const dot = A * C + B * D;
        const lenSq = C * C + D * D;
        let param = -1;
        
        if (lenSq !== 0) {
            param = dot / lenSq;
        }
        
        let xx, yy;
        
        if (param < 0) {
            xx = x1;
            yy = y1;
        } else if (param > 1) {
            xx = x2;
            yy = y2;
        } else {
            xx = x1 + param * C;
            yy = y1 + param * D;
        }
        
        const dx = px - xx;
        const dy = py - yy;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        return distance < 10;
    }
    
    unhighlightEdges() {
        for (const [edgeKey, edge] of this.edges) {
            edge.classList.remove('highlighted');
        }
    }
    
    removeHighlightedEdge() {
        for (const [edgeKey, edge] of this.edges) {
            if (edge.classList.contains('highlighted')) {
                this.canvas.removeChild(edge);
                this.edges.delete(edgeKey);
                this.updateMatrix();
                break;
            }
        }
    }
    
    removeEdge(edgeElement) {
        for (const [edgeKey, edge] of this.edges) {
            if (edge === edgeElement) {
                this.canvas.removeChild(edge);
                this.edges.delete(edgeKey);
                this.updateMatrix();
                break;
            }
        }
    }

    updateMatrix() {
        if (this.vertices.size === 0) {
            this.matrixTable.innerHTML = '<p>Нет вершин</p>';
            return;
        }
        
        const ids = Array.from(this.vertices.keys()).sort((a, b) => a - b);
        let html = '<table><tr><th></th>';
        
        for (const id of ids) {
            html += `<th>${id}</th>`;
        }
        html += '</tr>';
        
        for (const id1 of ids) {
            html += `<tr><th>${id1}</th>`;
            for (const id2 of ids) {
                const key = `${Math.min(id1, id2)}-${Math.max(id1, id2)}`;
                const connected = this.edges.has(key) ? 'connected' : '';
                html += `<td class="${connected}" data-id1="${id1}" data-id2="${id2}">${connected ? '1' : '0'}</td>`;
            }
            html += '</tr>';
        }
        html += '</table>';
        
        this.matrixTable.innerHTML = html;
        
        this.matrixTable.querySelectorAll('td').forEach(cell => {
            if (cell.dataset.id1 && cell.dataset.id2) {
                cell.addEventListener('click', () => {
                    const id1 = parseInt(cell.dataset.id1);
                    const id2 = parseInt(cell.dataset.id2);
                    if (id1 !== id2) {
                        this.toggleEdge(id1, id2);
                    }
                });
            }
        });
    }

    toggleEdge(id1, id2) {
        const edgeKey = `${Math.min(id1, id2)}-${Math.max(id1, id2)}`;
        
        if (this.edges.has(edgeKey)) {
            const edge = this.edges.get(edgeKey);
            this.canvas.removeChild(edge);
            this.edges.delete(edgeKey);
        } else {
            this.connectVertices(id1, id2);
        }
        this.updateMatrix();
    }

    clearGraph() {
        // Создаем копию массивов вершин и ребер, чтобы избежать проблем с итерацией
        const verticesToRemove = Array.from(this.vertices.keys());
        const edgesToRemove = Array.from(this.edges.keys());
        
        // Удаляем все вершины
        verticesToRemove.forEach(vertexId => {
            this.removeVertex(vertexId);
        });
        
        // Удаляем все ребра
        edgesToRemove.forEach(edgeKey => {
            const edge = this.edges.get(edgeKey);
            if (edge) {
                this.canvas.removeChild(edge);
                this.edges.delete(edgeKey);
            }
        });
        
        // Сбрасываем состояние
        this.vertices.clear();
        this.edges.clear();
        this.nextId = 1;
        this.selectedVertex = null;
        this.dragging = null;
        this.updateMatrix();
    }

    checkSolution() {
        alert('Функция проверки решения будет реализована позже');
    }
}

new Graph();