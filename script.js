document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('addMemberBtn')) {
        let members = [];
        let expenses = [];

        const memberNameInput = document.getElementById('memberName');
        const addMemberBtn = document.getElementById('addMemberBtn');
        const memberList = document.getElementById('memberList');
        const paidBySelect = document.getElementById('paidBy');
        const expenseDescriptionInput = document.getElementById('expenseDescription');
        const expenseAmountInput = document.getElementById('expenseAmount');
        const addExpenseBtn = document.getElementById('addExpenseBtn');
        const expenseLog = document.getElementById('expenseLog');
        const summaryList = document.getElementById('summaryList');
        const visualizerContainer = document.getElementById('visualizerContainer');
        const transactionVisualizer = document.getElementById('transactionVisualizer');
        
        function renderMembers() {
            memberList.innerHTML = '';
            paidBySelect.innerHTML = '<option value="">Select who paid</option>';
            
            members.forEach(member => {
                const li = document.createElement('li');
                li.textContent = member;
                memberList.appendChild(li);

                const option = document.createElement('option');
                option.value = member;
                option.textContent = member;
                paidBySelect.appendChild(option);
            });
        }

        function renderExpenses() {
            expenseLog.innerHTML = '';
            if (expenses.length === 0) {
                expenseLog.innerHTML = '<p style="color: #888;">No expenses added yet.</p>';
                return;
            }

            expenses.forEach(expense => {
                const expenseDiv = document.createElement('div');
                expenseDiv.style.display = 'flex';
                expenseDiv.style.justifyContent = 'space-between';
                expenseDiv.style.padding = '0.5rem';
                expenseDiv.style.borderBottom = '1px solid #eee';
                
                expenseDiv.innerHTML = `
                    <div>
                        <strong>${expense.description}</strong>
                        <div style="font-size: 0.8rem; color: #666;">Paid by: ${expense.paidBy}</div>
                    </div>
                    <div style="font-weight: bold; color: #c2185b;">₹${expense.amount.toFixed(2)}</div>
                `;
                expenseLog.appendChild(expenseDiv);
            });
        }

        function renderSummary() {
            if (members.length === 0 || expenses.length === 0) {
                summaryList.innerHTML = '<p style="color: #888;">Add members and expenses to see the summary.</p>';
                renderVisualizer([], []);
                return;
            }

            const totalExpense = expenses.reduce((sum, expense) => sum + expense.amount, 0);
            const sharePerPerson = totalExpense / members.length;
            
            const balances = {};
            members.forEach(member => balances[member] = 0);
            expenses.forEach(expense => balances[expense.paidBy] += expense.amount);
            members.forEach(member => balances[member] -= sharePerPerson);
            
            const owers = [];
            const oweds = [];

            for (const person in balances) {
                if (balances[person] < 0) {
                    owers.push({ name: person, amount: balances[person] });
                } else if (balances[person] > 0) {
                    oweds.push({ name: person, amount: balances[person] });
                }
            }

            const transactions = [];
            while (owers.length > 0 && oweds.length > 0) {
                const ower = owers[0];
                const owed = oweds[0];
                const amountToSettle = Math.min(-ower.amount, owed.amount);

                transactions.push(`${ower.name} owes ${owed.name} <span>₹${amountToSettle.toFixed(2)}</span>`);
                
                ower.amount += amountToSettle;
                owed.amount -= amountToSettle;

                if (Math.abs(ower.amount) < 0.01) owers.shift();
                if (Math.abs(owed.amount) < 0.01) oweds.shift();
            }

            summaryList.innerHTML = '';
            if (transactions.length === 0) {
                summaryList.innerHTML = '<p style="color: #2f855a; background-color: #f0fff4; padding: 0.75rem; border-radius: 4px;">All settled up!</p>';
            } else {
                 transactions.forEach(trans => {
                    const div = document.createElement('div');
                    div.className = 'summary-item owes';
                    div.innerHTML = trans;
                    summaryList.appendChild(div);
                });
            }
            
            renderVisualizer(members, transactions);
        }

        function renderVisualizer(members, transactions) {
            transactionVisualizer.innerHTML = '';

            if (members.length < 2 || transactions.length === 0) {
                visualizerContainer.innerHTML = '<p style="color: #888;">Add members and expenses to see the visualization.</p>';
                if (!document.getElementById('transactionVisualizer')) {
                    visualizerContainer.appendChild(transactionVisualizer);
                }
                return;
            }
            if(visualizerContainer.querySelector('p')) {
                visualizerContainer.querySelector('p').remove();
            }

            const width = transactionVisualizer.clientWidth;
            const height = transactionVisualizer.clientHeight;
            const centerX = width / 2;
            const centerY = height / 2;
            const radius = Math.min(width, height) / 2 - 40;
            const memberNodeRadius = 20;
            const memberPositions = {};

            members.forEach((member, index) => {
                const angle = (index / members.length) * 2 * Math.PI - (Math.PI / 2);
                const x = centerX + radius * Math.cos(angle);
                const y = centerY + radius * Math.sin(angle);
                memberPositions[member] = { x, y };
            });

            const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
            const marker = document.createElementNS('http://www.w3.org/2000/svg', 'marker');
            marker.setAttribute('id', 'arrowhead');
            marker.setAttribute('viewBox', '0 0 10 10');
            marker.setAttribute('refX', '8');
            marker.setAttribute('refY', '5');
            marker.setAttribute('markerWidth', '6');
            marker.setAttribute('markerHeight', '6');
            marker.setAttribute('orient', 'auto-start-reverse');
            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            path.setAttribute('d', 'M 0 0 L 10 5 L 0 10 z');
            path.style.fill = '#555';
            marker.appendChild(path);
            defs.appendChild(marker);
            transactionVisualizer.appendChild(defs);

            transactions.forEach(trans => {
                const parts = trans.split(' ');
                const owerName = parts[0];
                const owedName = parts[2];
                const amountMatch = trans.match(/₹([\d.]+)/);
                const amount = amountMatch ? `₹${amountMatch[1]}` : '';

                const startPos = memberPositions[owerName];
                const endPos = memberPositions[owedName];
                if (!startPos || !endPos) return;

                const dx = endPos.x - startPos.x;
                const dy = endPos.y - startPos.y;
                const length = Math.sqrt(dx * dx + dy * dy);
                const unitDx = dx / length;
                const unitDy = dy / length;

                const newStartX = startPos.x + unitDx * memberNodeRadius;
                const newStartY = startPos.y + unitDy * memberNodeRadius;
                const newEndX = endPos.x - unitDx * memberNodeRadius;
                const newEndY = endPos.y - unitDy * memberNodeRadius;

                const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                line.setAttribute('x1', newStartX);
                line.setAttribute('y1', newStartY);
                line.setAttribute('x2', newEndX);
                line.setAttribute('y2', newEndY);
                line.setAttribute('class', 'transaction-line');
                line.setAttribute('marker-end', 'url(#arrowhead)');
                transactionVisualizer.appendChild(line);

                const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
                text.setAttribute('x', (startPos.x + endPos.x) / 2);
                text.setAttribute('y', (startPos.y + endPos.y) / 2 - 5);
                text.textContent = amount;
                text.setAttribute('class', 'transaction-amount');
                transactionVisualizer.appendChild(text);
            });

            for (const member in memberPositions) {
                const pos = memberPositions[member];
                const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
                
                const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                circle.setAttribute('cx', pos.x);
                circle.setAttribute('cy', pos.y);
                circle.setAttribute('r', memberNodeRadius);
                circle.setAttribute('class', 'member-circle');
                g.appendChild(circle);

                const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
                text.setAttribute('x', pos.x);
                text.setAttribute('y', pos.y + 5);
                text.textContent = member.substring(0, 3);
                text.setAttribute('class', 'member-name');
                g.appendChild(text);
                transactionVisualizer.appendChild(g);
            }
        }

        function handleAddMember() {
            const name = memberNameInput.value.trim();
            if (name && !members.includes(name)) {
                members.push(name);
                renderMembers();
                renderSummary();
                memberNameInput.value = '';
                memberNameInput.focus();
            } else if (members.includes(name)) {
                alert('This member already exists in the group.');
            }
        }
        
        function handleAddExpense() {
            const description = expenseDescriptionInput.value.trim();
            const amount = parseFloat(expenseAmountInput.value);
            const paidBy = paidBySelect.value;

            if (description && amount > 0 && paidBy) {
                expenses.push({ description, amount, paidBy });
                renderExpenses();
                renderSummary();
                
                expenseDescriptionInput.value = '';
                expenseAmountInput.value = '';
                paidBySelect.value = '';
            } else {
                alert('Please fill out all expense fields correctly.');
            }
        }

        addMemberBtn.addEventListener('click', handleAddMember);
        memberNameInput.addEventListener('keypress', (e) => {
              if (e.key === 'Enter') handleAddMember();
        });
        
        addExpenseBtn.addEventListener('click', handleAddExpense);

        renderVisualizer([], []);
    }

    // --- Login/Signup Logic ---
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        let users = [];
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const userNameInput = document.getElementById('userName');
            const userEmailInput = document.getElementById('userEmail');
            const loginMessage = document.getElementById('loginMessage');
            const name = userNameInput.value.trim();
            const email = userEmailInput.value.trim().toLowerCase();

            if (!name || !email) {
                loginMessage.textContent = 'Please fill out all fields.';
                loginMessage.style.color = '#c53030';
                return;
            }

            const existingUser = users.find(user => user.email === email);

            if (existingUser) {
                loginMessage.textContent = `Welcome back, ${existingUser.name}! Redirecting...`;
            } else {
                users.push({ name, email });
                loginMessage.textContent = `Welcome, ${name}! Your account is created. Redirecting...`;
            }
            
            loginMessage.style.color = '#2f855a';
            userNameInput.disabled = true;
            userEmailInput.disabled = true;
            loginForm.querySelector('button').disabled = true;

            setTimeout(() => {
                window.location.href = 'new_plan.html';
            }, 2000);
        });
    }
});