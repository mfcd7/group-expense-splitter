document.addEventListener('DOMContentLoaded', () => {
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
            return;
        }

        transactions.forEach(trans => {
            const div = document.createElement('div');
            div.className = 'summary-item owes';
            div.innerHTML = trans;
            summaryList.appendChild(div);
        });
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
});