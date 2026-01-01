class TreeNode {
    constructor(value) {
        this.value = value;
        this.left = null;
        this.right = null;
        this.parent = null;
        this.x = 0;
        this.y = 0;
        this.radius = 25;
        this.color = '#4361ee';
        this.highlight = false;
        this.visited = false;
        this.selected = false;
        this.depth = 0;
        this.isRoot = false;
    }
}

class BinaryTree {
    constructor() {
        this.root = null;
        this.selectedNode = null;
        this.traversalPath = [];
        this.currentTraversal = [];
        this.animationSpeed = 800;
        this.isAnimating = false;
        this.viewOffsetX = 0;
        this.viewOffsetY = 0;
        this.zoomLevel = 1;
        this.minZoom = 0.3;
        this.maxZoom = 3;
        this.isDragging = false;
        this.dragStart = { x: 0, y: 0 };
        this.allNodes = [];
    }

    // ========== INSERT OPERATIONS ==========
    insert(value) {
        if (!this.root) {
            return this.insertAsRoot(value);
        }
        return this.insertAtPosition(value);
    }

    insertAsRoot(value) {
        if (this.root) {
            this.showNotification('Tree already has a root!', true);
            return false;
        }
        this.root = new TreeNode(value);
        this.root.isRoot = true;
        this.selectedNode = this.root;
        this.showNotification(`Root node ${value} created`, false, 'success');
        return true;
    }

    insertAtPosition(value) {
        if (!this.root) {
            return this.insertAsRoot(value);
        }

        let current = this.root;
        let parent = null;

        while (current) {
            parent = current;
            if (value < current.value) {
                current = current.left;
            } else if (value > current.value) {
                current = current.right;
            } else {
                this.showNotification(`Node ${value} already exists!`, true);
                return false;
            }
        }

        const newNode = new TreeNode(value);
        newNode.parent = parent;
        newNode.depth = parent.depth + 1;

        if (value < parent.value) {
            parent.left = newNode;
            this.showNotification(`Inserted ${value} as left child of ${parent.value}`, false, 'success');
        } else {
            parent.right = newNode;
            this.showNotification(`Inserted ${value} as right child of ${parent.value}`, false, 'success');
        }

        this.selectedNode = newNode;
        return true;
    }

    insertLeft(parent, value) {
        if (!parent) {
            this.showNotification('Please select a node first', true);
            return false;
        }
        
        if (parent.left) {
            this.showNotification('Left child already exists!', true);
            return false;
        }
        
        const newNode = new TreeNode(value);
        newNode.parent = parent;
        newNode.depth = parent.depth + 1;
        parent.left = newNode;
        
        this.showNotification(`Inserted ${value} as left child of ${parent.value}`, false, 'success');
        this.selectedNode = newNode;
        return true;
    }

    insertRight(parent, value) {
        if (!parent) {
            this.showNotification('Please select a node first', true);
            return false;
        }
        
        if (parent.right) {
            this.showNotification('Right child already exists!', true);
            return false;
        }
        
        const newNode = new TreeNode(value);
        newNode.parent = parent;
        newNode.depth = parent.depth + 1;
        parent.right = newNode;
        
        this.showNotification(`Inserted ${value} as right child of ${parent.value}`, false, 'success');
        this.selectedNode = newNode;
        return true;
    }

    // ========== DELETE OPERATIONS ==========
    deleteSelected() {
        if (!this.selectedNode) {
            this.showNotification('Please select a node first', true);
            return false;
        }

        const value = this.selectedNode.value;
        
        if (this.selectedNode === this.root) {
            this.root = null;
            this.selectedNode = null;
            this.showNotification('Root node deleted', false, 'warning');
            return true;
        }
    
        const parent = this.selectedNode.parent;
        
        if (parent.left === this.selectedNode) {
            parent.left = null;
        } else {
            parent.right = null;
        }

        this.selectedNode = parent;
        this.showNotification(`Node ${value} deleted`, false, 'warning');
        return true;
    }

    deleteByValue(value) {
        this.root = this._deleteNode(this.root, value);
    }

    _deleteNode(node, value) {
        if (!node) {
            this.showNotification(`Node ${value} not found!`, true);
            return null;
        }

        if (value < node.value) {
            node.left = this._deleteNode(node.left, value);
        } else if (value > node.value) {
            node.right = this._deleteNode(node.right, value);
        } else {
            if (node === this.selectedNode) {
                this.selectedNode = null;
            }

            if (!node.left && !node.right) {
                this.showNotification(`Node ${value} deleted`, false, 'warning');
                return null;
            }

            if (!node.left) {
                if (node.right) node.right.parent = node.parent;
                this.showNotification(`Node ${value} deleted, replaced with right child`, false, 'warning');
                return node.right;
            }

            if (!node.right) {
                if (node.left) node.left.parent = node.parent;
                this.showNotification(`Node ${value} deleted, replaced with left child`, false, 'warning');
                return node.left;
            }

            const successor = this._findMin(node.right);
            node.value = successor.value;
            node.right = this._deleteNode(node.right, successor.value);
            this.showNotification(`Node ${value} replaced with ${successor.value}`, false, 'warning');
        }

        return node;
    }

    // ========== SEARCH OPERATIONS ==========
    search(value) {
        this.resetTreeState();
        let current = this.root;
        const path = [];

        while (current) {
            path.push(current);
            current.visited = true;

            if (value === current.value) {
                current.highlight = true;
                this.selectedNode = current;
                this.showNotification(`Found node ${value}!`, false, 'success');
                this.updateTraversalDisplay(path.map(n => n.value));
                return true;
            } else if (value < current.value) {
                current = current.left;
            } else {
                current = current.right;
            }
        }

        this.showNotification(`Node ${value} not found!`, true);
        return false;
    }

    findMin() {
        if (!this.root) {
            this.showNotification('Tree is empty!', true);
            return null;
        }

        const minNode = this._findMin(this.root);
        this.highlightNode(minNode);
        this.selectedNode = minNode;
        this.showNotification(`Minimum value: ${minNode.value}`, false, 'success');
        return minNode.value;
    }

    findMax() {
        if (!this.root) {
            this.showNotification('Tree is empty!', true);
            return null;
        }

        const maxNode = this._findMax(this.root);
        this.highlightNode(maxNode);
        this.selectedNode = maxNode;
        this.showNotification(`Maximum value: ${maxNode.value}`, false, 'success');
        return maxNode.value;
    }

    _findMin(node) {
        while (node && node.left) node = node.left;
        return node;
    }

    _findMax(node) {
        while (node && node.right) node = node.right;
        return node;
    }

    // ========== TRAVERSAL OPERATIONS ==========
    async inorderTraversal() {
        if (this.isAnimating) return;
        this.resetTreeState();
        this.currentTraversal = [];
        this.isAnimating = true;
        
        await this._inorder(this.root);
        this.updateTraversalDisplay(this.currentTraversal);
        this.showNotification('Inorder traversal completed', false, 'success');
        this.isAnimating = false;
    }

    async _inorder(node) {
        if (!node || !this.isAnimating) return;
        
        await this._inorder(node.left);
        
        node.visited = true;
        await this.sleep(this.animationSpeed);
        this.currentTraversal.push(node.value);
        
        await this._inorder(node.right);
    }

    async preorderTraversal() {
        if (this.isAnimating) return;
        this.resetTreeState();
        this.currentTraversal = [];
        this.isAnimating = true;
        
        await this._preorder(this.root);
        this.updateTraversalDisplay(this.currentTraversal);
        this.showNotification('Preorder traversal completed', false, 'success');
        this.isAnimating = false;
    }

    async _preorder(node) {
        if (!node || !this.isAnimating) return;
        
        node.visited = true;
        await this.sleep(this.animationSpeed);
        this.currentTraversal.push(node.value);
        
        await this._preorder(node.left);
        await this._preorder(node.right);
    }

    async postorderTraversal() {
        if (this.isAnimating) return;
        this.resetTreeState();
        this.currentTraversal = [];
        this.isAnimating = true;
        
        await this._postorder(this.root);
        this.updateTraversalDisplay(this.currentTraversal);
        this.showNotification('Postorder traversal completed', false, 'success');
        this.isAnimating = false;
    }

    async _postorder(node) {
        if (!node || !this.isAnimating) return;
        
        await this._postorder(node.left);
        await this._postorder(node.right);
        
        node.visited = true;
        await this.sleep(this.animationSpeed);
        this.currentTraversal.push(node.value);
    }

    async levelOrderTraversal() {
        if (this.isAnimating) return;
        this.resetTreeState();
        this.currentTraversal = [];
        this.isAnimating = true;
        
        if (!this.root) return;
        
        const queue = [this.root];
        
        while (queue.length > 0 && this.isAnimating) {
            const levelSize = queue.length;
            
            for (let i = 0; i < levelSize && this.isAnimating; i++) {
                const node = queue.shift();
                
                node.visited = true;
                await this.sleep(this.animationSpeed);
                this.currentTraversal.push(node.value);
                
                if (node.left) queue.push(node.left);
                if (node.right) queue.push(node.right);
            }
        }
        
        this.updateTraversalDisplay(this.currentTraversal);
        this.showNotification('Level order traversal completed', false, 'success');
        this.isAnimating = false;
    }

    // ========== TREE OPERATIONS ==========
    balanceTree() {
        if (!this.root) {
            this.showNotification('Tree is empty!', true);
            return;
        }

        const nodes = [];
        this._storeInorder(this.root, nodes);
        
        nodes.forEach(node => {
            node.left = null;
            node.right = null;
            node.parent = null;
        });
        
        this.root = this._buildBalancedTree(nodes, 0, nodes.length - 1);
        this._calculateDepth(this.root, 0);
        
        this.selectedNode = this.root;
        this.showNotification('Tree balanced successfully', false, 'success');
    }

    createRandomTree(count = 10) {
        this.clearTree();
        const values = new Set();
        
        while (values.size < count) {
            const value = Math.floor(Math.random() * 90) + 10;
            values.add(value);
        }
        
        Array.from(values).forEach(value => {
            this.insert(value);
        });
        
        this.selectedNode = this.root;
        this.showNotification(`Created random tree with ${count} nodes`, false, 'success');
    }

    clearTree() {
        this.root = null;
        this.selectedNode = null;
        this.resetTreeState();
        this.resetView();
        this.showNotification('Tree cleared', false, 'warning');
    }

    // ========== HELPER METHODS ==========
    _storeInorder(node, nodes) {
        if (!node) return;
        this._storeInorder(node.left, nodes);
        nodes.push(node);
        this._storeInorder(node.right, nodes);
    }

    _buildBalancedTree(nodes, start, end) {
        if (start > end) return null;
        
        const mid = Math.floor((start + end) / 2);
        const node = nodes[mid];
        
        node.left = this._buildBalancedTree(nodes, start, mid - 1);
        node.right = this._buildBalancedTree(nodes, mid + 1, end);
        
        if (node.left) node.left.parent = node;
        if (node.right) node.right.parent = node;
        
        return node;
    }

    _calculateDepth(node, depth) {
        if (!node) return;
        node.depth = depth;
        this._calculateDepth(node.left, depth + 1);
        this._calculateDepth(node.right, depth + 1);
    }

    resetTreeState() {
        this._resetNodeState(this.root);
        this.traversalPath = [];
        this.currentTraversal = [];
    }

    _resetNodeState(node) {
        if (!node) return;
        node.visited = false;
        node.highlight = false;
        node.color = '#4361ee';
        this._resetNodeState(node.left);
        this._resetNodeState(node.right);
    }

    selectNode(node) {
        if (this.selectedNode) {
            this.selectedNode.selected = false;
            this.selectedNode.color = '#4361ee';
        }
        
        this.selectedNode = node;
        if (node) {
            node.selected = true;
            node.color = '#2ecc71';
        }
        
        this.updateSelectedNodeDisplay();
    }

    highlightNode(node) {
        this.resetTreeState();
        if (node) {
            node.highlight = true;
            node.color = '#e74c3c';
        }
    }

    getNodeCount() {
        return this._countNodes(this.root);
    }

    _countNodes(node) {
        if (!node) return 0;
        return 1 + this._countNodes(node.left) + this._countNodes(node.right);
    }

    getTreeHeight() {
        return this._getHeight(this.root);
    }

    _getHeight(node) {
        if (!node) return 0;
        return 1 + Math.max(this._getHeight(node.left), this._getHeight(node.right));
    }

    getBalanceFactor() {
        if (!this.root) return 0;
        const leftHeight = this._getHeight(this.root.left);
        const rightHeight = this._getHeight(this.root.right);
        return leftHeight - rightHeight;
    }

    getSelectedChildren() {
        if (!this.selectedNode) return 0;
        let count = 0;
        if (this.selectedNode.left) count++;
        if (this.selectedNode.right) count++;
        return count;
    }

    // ========== VIEW CONTROLS ==========
    resetView() {
        this.viewOffsetX = 0;
        this.viewOffsetY = 0;
        this.zoomLevel = 1;
        this.updateZoomDisplay();
    }

    centerOnTree(canvasWidth, canvasHeight) {
        if (!this.root) return;
        
        const treeWidth = this.getTreeWidth();
        const treeHeight = this.getTreeHeight() * 100;
        
        this.viewOffsetX = (canvasWidth - treeWidth * this.zoomLevel) / 2;
        this.viewOffsetY = (canvasHeight - treeHeight * this.zoomLevel) / 2;
    }

    getTreeWidth() {
        return Math.pow(2, this.getTreeHeight() - 1) * 80;
    }

    pan(dx, dy) {
        this.viewOffsetX += dx / this.zoomLevel;
        this.viewOffsetY += dy / this.zoomLevel;
    }

    zoom(factor, centerX, centerY) {
        const oldZoom = this.zoomLevel;
        this.zoomLevel = Math.max(this.minZoom, Math.min(this.maxZoom, this.zoomLevel * factor));
        
        const scaleChange = this.zoomLevel / oldZoom;
        this.viewOffsetX = centerX - (centerX - this.viewOffsetX) * scaleChange;
        this.viewOffsetY = centerY - (centerY - this.viewOffsetY) * scaleChange;
        
        this.updateZoomDisplay();
    }

    updateZoomDisplay() {
        const zoomPercent = Math.round(this.zoomLevel * 100);
        document.getElementById('zoomValue').textContent = `${zoomPercent}%`;
    }

    getNodeAtPosition(x, y, nodes) {
        const adjustedX = (x - this.viewOffsetX) / this.zoomLevel;
        const adjustedY = (y - this.viewOffsetY) / this.zoomLevel;
        
        for (let i = nodes.length - 1; i >= 0; i--) {
            const node = nodes[i];
            const distance = Math.sqrt(
                Math.pow(adjustedX - node.x, 2) + 
                Math.pow(adjustedY - node.y, 2)
            );
            
            if (distance <= node.radius) {
                return node;
            }
        }
        return null;
    }

    // ========== UI UPDATES ==========
    updateSelectedNodeDisplay() {
        if (this.selectedNode) {
            document.getElementById('selectedValue').textContent = this.selectedNode.value;
            document.getElementById('selectedDepth').textContent = this.selectedNode.depth;
            document.getElementById('selectedChildren').textContent = this.getSelectedChildren();
        } else {
            document.getElementById('selectedValue').textContent = 'None';
            document.getElementById('selectedDepth').textContent = '0';
            document.getElementById('selectedChildren').textContent = '0';
        }
    }

    updateStatistics() {
        document.getElementById('nodeCount').textContent = this.getNodeCount();
        document.getElementById('treeHeight').textContent = this.getTreeHeight();
        document.getElementById('balanceFactor').textContent = this.getBalanceFactor();
    }

    updateTraversalDisplay(values) {
        const output = document.getElementById('traversalOutput');
        output.innerHTML = '';
        
        if (values.length === 0) {
            output.innerHTML = '<p class="placeholder">Traversal sequence will appear here...</p>';
            return;
        }
        
        const pathString = values.join(' → ');
        output.textContent = pathString;
    }

    // ========== UTILITIES ==========
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    showNotification(message, isError = false, type = '') {
        const notification = document.getElementById('notification');
        notification.textContent = message;
        notification.className = 'notification';
        
        if (type) {
            notification.classList.add(type);
        } else if (isError) {
            notification.classList.add('error');
        } else {
            notification.classList.add('success');
        }
        
        notification.classList.add('show');
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                notification.className = 'notification';
            }, 300);
        }, 3000);
    }

    collectAllNodes() {
        this.allNodes = [];
        this._collectNodes(this.root);
        return this.allNodes;
    }

    _collectNodes(node) {
        if (!node) return;
        this.allNodes.push(node);
        this._collectNodes(node.left);
        this._collectNodes(node.right);
    }
}

class TreeVisualizer {
    constructor(canvas, tree) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.tree = tree;
        this.nodeRadius = 25;
        this.horizontalSpacing = 80;
        this.verticalSpacing = 100;
        
        this.setupCanvas();
        this.setupEventListeners();
        this.animationFrame = null;
        this.animate();
    }

    setupCanvas() {
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
    }

    resizeCanvas() {
        const container = this.canvas.parentElement;
        this.canvas.width = container.clientWidth;
        this.canvas.height = container.clientHeight;
    }

    setupEventListeners() {
        // Mouse events
        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mouseup', () => this.handleMouseUp());
        this.canvas.addEventListener('wheel', (e) => this.handleWheel(e));
        
        // Touch events
        this.canvas.addEventListener('touchstart', (e) => this.handleTouchStart(e), { passive: false });
        this.canvas.addEventListener('touchmove', (e) => this.handleTouchMove(e), { passive: false });
        this.canvas.addEventListener('touchend', () => this.handleTouchEnd());
        
        // Update mouse coordinates
        this.canvas.addEventListener('mousemove', (e) => this.updateMouseCoordinates(e));
    }

    handleMouseDown(e) {
        if (e.button === 0) {
            const rect = this.canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const nodes = this.tree.collectAllNodes();
            const clickedNode = this.tree.getNodeAtPosition(x, y, nodes);
            
            if (clickedNode) {
                this.tree.selectNode(clickedNode);
                return;
            }
            
            this.tree.isDragging = true;
            this.tree.dragStart = { x, y };
            this.canvas.style.cursor = 'grabbing';
        }
    }

    handleMouseMove(e) {
        if (this.tree.isDragging) {
            const rect = this.canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const dx = x - this.tree.dragStart.x;
            const dy = y - this.tree.dragStart.y;
            
            this.tree.pan(dx, dy);
            this.tree.dragStart = { x, y };
        }
    }

    handleMouseUp() {
        this.tree.isDragging = false;
        this.canvas.style.cursor = 'default';
    }

    handleWheel(e) {
        e.preventDefault();
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
        this.tree.zoom(zoomFactor, x, y);
    }

    handleTouchStart(e) {
        e.preventDefault();
        if (e.touches.length === 1) {
            const touch = e.touches[0];
            const rect = this.canvas.getBoundingClientRect();
            const x = touch.clientX - rect.left;
            const y = touch.clientY - rect.top;
            
            this.tree.isDragging = true;
            this.tree.dragStart = { x, y };
        }
    }

    handleTouchMove(e) {
        e.preventDefault();
        if (e.touches.length === 1 && this.tree.isDragging) {
            const touch = e.touches[0];
            const rect = this.canvas.getBoundingClientRect();
            const x = touch.clientX - rect.left;
            const y = touch.clientY - rect.top;
            
            const dx = x - this.tree.dragStart.x;
            const dy = y - this.tree.dragStart.y;
            
            this.tree.pan(dx, dy);
            this.tree.dragStart = { x, y };
        }
    }

    handleTouchEnd() {
        this.tree.isDragging = false;
    }

    updateMouseCoordinates(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = Math.round(e.clientX - rect.left);
        const y = Math.round(e.clientY - rect.top);
        
        document.getElementById('mouseX').textContent = x;
        document.getElementById('mouseY').textContent = y;
    }

    calculateNodePositions() {
        if (!this.tree.root) return;
        
        const totalDepth = this.tree.getTreeHeight();
        const treeWidth = Math.pow(2, totalDepth - 1) * this.horizontalSpacing;
        
        this.calculatePositions(
            this.tree.root,
            this.canvas.width / 2 / this.tree.zoomLevel,
            100 / this.tree.zoomLevel,
            treeWidth / 2,
            0
        );
    }

    calculatePositions(node, x, y, offsetX, depth) {
        if (!node) return;
        
        node.x = x;
        node.y = y;
        node.depth = depth;
        
        const verticalOffset = this.verticalSpacing;
        const horizontalOffset = Math.max(offsetX / 2, this.horizontalSpacing / 2);
        
        if (node.left) {
            this.calculatePositions(
                node.left,
                x - horizontalOffset,
                y + verticalOffset,
                horizontalOffset,
                depth + 1
            );
        }
        
        if (node.right) {
            this.calculatePositions(
                node.right,
                x + horizontalOffset,
                y + verticalOffset,
                horizontalOffset,
                depth + 1
            );
        }
    }

    drawTree() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.save();
        this.ctx.translate(this.tree.viewOffsetX, this.tree.viewOffsetY);
        this.ctx.scale(this.tree.zoomLevel, this.tree.zoomLevel);
        
        if (this.tree.zoomLevel > 0.5) {
            this.drawGrid();
        }
        
        if (this.tree.root) {
            this.drawConnections(this.tree.root);
            this.drawNodes(this.tree.root);
        } else {
            this.drawEmptyState();
        }
        
        this.ctx.restore();
    }

    drawGrid() {
        const gridSize = 50;
        const offsetX = -this.tree.viewOffsetX / this.tree.zoomLevel;
        const offsetY = -this.tree.viewOffsetY / this.tree.zoomLevel;
        
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        this.ctx.lineWidth = 1;
        
        const startX = Math.floor(offsetX / gridSize) * gridSize;
        const endX = this.canvas.width / this.tree.zoomLevel;
        
        for (let x = startX; x < endX; x += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height / this.tree.zoomLevel);
            this.ctx.stroke();
        }
        
        const startY = Math.floor(offsetY / gridSize) * gridSize;
        const endY = this.canvas.height / this.tree.zoomLevel;
        
        for (let y = startY; y < endY; y += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(endX, y);
            this.ctx.stroke();
        }
    }

    drawEmptyState() {
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.font = '20px Poppins';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(
            'Tree is empty. Insert a node to begin.',
            this.canvas.width / 2 / this.tree.zoomLevel,
            this.canvas.height / 2 / this.tree.zoomLevel
        );
    }

    drawConnections(node) {
        if (!node) return;
        
        if (node.left) {
            this.drawConnection(node, node.left);
            this.drawConnections(node.left);
        }
        
        if (node.right) {
            this.drawConnection(node, node.right);
            this.drawConnections(node.right);
        }
    }

    drawConnection(fromNode, toNode) {
        this.ctx.beginPath();
        this.ctx.moveTo(fromNode.x, fromNode.y);
        
        const controlY = fromNode.y + (toNode.y - fromNode.y) * 0.5;
        this.ctx.bezierCurveTo(
            fromNode.x, controlY,
            toNode.x, controlY,
            toNode.x, toNode.y
        );
        
        if (fromNode.visited && toNode.visited) {
            this.ctx.strokeStyle = '#f39c12';
            this.ctx.lineWidth = 3;
        } else if (fromNode.selected || toNode.selected) {
            this.ctx.strokeStyle = '#2ecc71';
            this.ctx.lineWidth = 2.5;
        } else {
            this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
            this.ctx.lineWidth = 2;
        }
        
        this.ctx.stroke();
    }

    drawNodes(node) {
        if (!node) return;
        
        this.drawNodes(node.left);
        this.drawNodes(node.right);
        this.drawNode(node);
    }

    drawNode(node) {
        let color = node.color;
        
        // Draw glow for highlighted nodes
        if (node.highlight || node.selected || node.isRoot) {
            this.ctx.beginPath();
            this.ctx.arc(node.x, node.y, node.radius + 5, 0, Math.PI * 2);
            const gradient = this.ctx.createRadialGradient(
                node.x, node.y, node.radius,
                node.x, node.y, node.radius + 10
            );
            gradient.addColorStop(0, color + '80');
            gradient.addColorStop(1, color + '00');
            this.ctx.fillStyle = gradient;
            this.ctx.fill();
        }
        
        // Draw node
        this.ctx.beginPath();
        this.ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        
        const nodeGradient = this.ctx.createRadialGradient(
            node.x - node.radius / 3,
            node.y - node.radius / 3,
            0,
            node.x,
            node.y,
            node.radius
        );
        nodeGradient.addColorStop(0, color + 'ff');
        nodeGradient.addColorStop(0.7, color + 'cc');
        nodeGradient.addColorStop(1, color + '99');
        
        this.ctx.fillStyle = nodeGradient;
        this.ctx.fill();
        
        // Draw border
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
        
        // Draw value
        this.ctx.fillStyle = 'white';
        this.ctx.font = 'bold 16px Poppins';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(node.value, node.x, node.y);
        
        // Draw depth if zoomed in
        if (this.tree.zoomLevel > 0.7) {
            this.ctx.font = '10px Poppins';
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
            this.ctx.fillText(`D:${node.depth}`, node.x, node.y + node.radius + 12);
        }
    }

    fitTreeToView() {
        if (!this.tree.root) return;
        
        const nodes = this.tree.collectAllNodes();
        if (nodes.length === 0) return;
        
        let minX = Infinity, maxX = -Infinity;
        let minY = Infinity, maxY = -Infinity;
        
        nodes.forEach(node => {
            minX = Math.min(minX, node.x);
            maxX = Math.max(maxX, node.x);
            minY = Math.min(minY, node.y);
            maxY = Math.max(maxY, node.y);
        });
        
        const treeWidth = maxX - minX + this.nodeRadius * 4;
        const treeHeight = maxY - minY + this.nodeRadius * 4;
        
        const scaleX = this.canvas.width / treeWidth;
        const scaleY = this.canvas.height / treeHeight;
        const scale = Math.min(scaleX, scaleY) * 0.8;
        
        this.tree.zoomLevel = Math.max(this.tree.minZoom, Math.min(this.tree.maxZoom, scale));
        
        const centerX = (minX + maxX) / 2;
        const centerY = (minY + maxY) / 2;
        
        this.tree.viewOffsetX = this.canvas.width / 2 - centerX * this.tree.zoomLevel;
        this.tree.viewOffsetY = this.canvas.height / 2 - centerY * this.tree.zoomLevel;
        
        this.tree.updateZoomDisplay();
    }

    animate() {
        this.calculateNodePositions();
        this.drawTree();
        
        this.tree.updateStatistics();
        this.tree.updateSelectedNodeDisplay();
        
        this.animationFrame = requestAnimationFrame(() => this.animate());
    }

    cleanup() {
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
        }
    }
}

// ========== MAIN APPLICATION ==========
document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('treeCanvas');
    const tree = new BinaryTree();
    const visualizer = new TreeVisualizer(canvas, tree);
    
    // Setup all event listeners
    setupEventListeners(tree, visualizer);
    
    // Create initial tree
    setTimeout(() => {
        tree.createRandomTree(8);
        visualizer.fitTreeToView();
    }, 100);
    
    // Cleanup
    window.addEventListener('beforeunload', () => {
        visualizer.cleanup();
    });
});

function setupEventListeners(tree, visualizer) {
    const canvas = document.getElementById('treeCanvas');
    
    // ========== INSERT BUTTONS ==========
    document.getElementById('insertBtn').addEventListener('click', () => {
        const value = parseInt(document.getElementById('nodeValue').value);
        if (!isNaN(value) && value >= 1 && value <= 999) {
            tree.insert(value);
            document.getElementById('nodeValue').value = '';
        } else {
            tree.showNotification('Please enter a valid number between 1 and 999', true);
        }
    });
    
    document.getElementById('insertLeftBtn').addEventListener('click', () => {
        const value = parseInt(document.getElementById('nodeValue').value);
        if (!isNaN(value) && value >= 1 && value <= 999) {
            tree.insertLeft(tree.selectedNode, value);
            document.getElementById('nodeValue').value = '';
        } else {
            tree.showNotification('Please enter a valid number between 1 and 999', true);
        }
    });
    
    document.getElementById('insertRightBtn').addEventListener('click', () => {
        const value = parseInt(document.getElementById('nodeValue').value);
        if (!isNaN(value) && value >= 1 && value <= 999) {
            tree.insertRight(tree.selectedNode, value);
            document.getElementById('nodeValue').value = '';
        } else {
            tree.showNotification('Please enter a valid number between 1 and 999', true);
        }
    });
    
    // ========== DELETE BUTTONS ==========
    document.getElementById('deleteBtn').addEventListener('click', () => {
        const value = parseInt(document.getElementById('nodeValue').value);
        if (!isNaN(value)) {
            tree.deleteByValue(value);
            document.getElementById('nodeValue').value = '';
        } else if (tree.selectedNode) {
            tree.deleteSelected();
        } else {
            tree.showNotification('Please select a node or enter a value to delete', true);
        }
    });
    
    // ========== TREE OPERATIONS ==========
    document.getElementById('randomTreeBtn').addEventListener('click', () => {
        tree.createRandomTree(10);
        visualizer.fitTreeToView();
    });
    
    document.getElementById('clearTreeBtn').addEventListener('click', () => {
        tree.clearTree();
    });
    
    document.getElementById('balanceTreeBtn').addEventListener('click', () => {
        tree.balanceTree();
        visualizer.fitTreeToView();
    });
    
    // ========== SEARCH BUTTONS ==========
    document.getElementById('searchBtn').addEventListener('click', () => {
        const value = parseInt(document.getElementById('searchValue').value);
        if (!isNaN(value)) {
            tree.search(value);
            document.getElementById('searchValue').value = '';
        } else {
            tree.showNotification('Please enter a valid number to search', true);
        }
    });
    
    document.getElementById('findMinBtn').addEventListener('click', () => {
        tree.findMin();
    });
    
    document.getElementById('findMaxBtn').addEventListener('click', () => {
        tree.findMax();
    });
    
    // ========== TRAVERSAL BUTTONS ==========
    document.getElementById('inorderBtn').addEventListener('click', () => {
        tree.inorderTraversal();
    });
    
    document.getElementById('preorderBtn').addEventListener('click', () => {
        tree.preorderTraversal();
    });
    
    document.getElementById('postorderBtn').addEventListener('click', () => {
        tree.postorderTraversal();
    });
    
    document.getElementById('levelorderBtn').addEventListener('click', () => {
        tree.levelOrderTraversal();
    });
    
    // ========== VIEW CONTROLS ==========
    document.getElementById('resetViewBtn').addEventListener('click', () => {
        tree.resetView();
    });
    
    document.getElementById('centerTreeBtn').addEventListener('click', () => {
        tree.centerOnTree(canvas.width, canvas.height);
    });
    
    document.getElementById('fitTreeBtn').addEventListener('click', () => {
        visualizer.fitTreeToView();
    });
    
    // ========== ZOOM CONTROLS ==========
    document.getElementById('zoomInBtn').addEventListener('click', () => {
        tree.zoom(1.2, canvas.width / 2, canvas.height / 2);
    });
    
    document.getElementById('zoomOutBtn').addEventListener('click', () => {
        tree.zoom(0.8, canvas.width / 2, canvas.height / 2);
    });
    
    // ========== NAVIGATION CONTROLS ==========
    document.getElementById('panUpBtn').addEventListener('click', () => {
        tree.pan(0, 50);
    });
    
    document.getElementById('panDownBtn').addEventListener('click', () => {
        tree.pan(0, -50);
    });
    
    document.getElementById('panLeftBtn').addEventListener('click', () => {
        tree.pan(50, 0);
    });
    
    document.getElementById('panRightBtn').addEventListener('click', () => {
        tree.pan(-50, 0);
    });
    
    // ========== SPEED CONTROL ==========
    const speedSlider = document.getElementById('speedSlider');
    const speedValue = document.getElementById('speedValue');
    
    speedSlider.addEventListener('input', () => {
        tree.animationSpeed = 2050 - speedSlider.value;
        speedValue.textContent = `${tree.animationSpeed}ms`;
    });
    
    // ========== KEYBOARD SHORTCUTS ==========
    document.addEventListener('keydown', (e) => {
        // Space for panning
        if (e.key === ' ') {
            canvas.style.cursor = 'grab';
            e.preventDefault();
        }
        
        // Delete key
        if ((e.key === 'Delete' || e.key === 'Backspace') && tree.selectedNode) {
            tree.deleteSelected();
        }
        
        // R for random tree
        if (e.key === 'r' || e.key === 'R') {
            if (e.ctrlKey) {
                document.getElementById('randomTreeBtn').click();
            }
        }
        
        // Arrow keys for panning
        const panAmount = e.shiftKey ? 100 : 50;
        switch(e.key) {
            case 'ArrowUp':
                tree.pan(0, panAmount);
                e.preventDefault();
                break;
            case 'ArrowDown':
                tree.pan(0, -panAmount);
                e.preventDefault();
                break;
            case 'ArrowLeft':
                tree.pan(panAmount, 0);
                e.preventDefault();
                break;
            case 'ArrowRight':
                tree.pan(-panAmount, 0);
                e.preventDefault();
                break;
        }
    });
    
    document.addEventListener('keyup', (e) => {
        if (e.key === ' ') {
            canvas.style.cursor = 'default';
        }
    });
    
    // ========== INPUT ENTER KEY ==========
    document.getElementById('nodeValue').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            document.getElementById('insertBtn').click();
        }
    });
    
    document.getElementById('searchValue').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            document.getElementById('searchBtn').click();
        }
    });
    
    // ========== INITIAL FOCUS ==========
    document.getElementById('nodeValue').focus();
}