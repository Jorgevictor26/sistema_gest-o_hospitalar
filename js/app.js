// Aguardar DOM carregar
document.addEventListener('DOMContentLoaded', async () => {
    console.log('🚀 Inicializando Dashboard...');
    
    // ========== ELEMENTOS DO DOM ==========
    const totalPatientsEl = document.getElementById('totalPatients');
    const totalBilledEl = document.getElementById('totalBilled');
    const totalReceivedEl = document.getElementById('totalReceived');
    const totalDebtEl = document.getElementById('totalDebt');
    const todayConsultationsBody = document.getElementById('todayConsultations');
    
    // ========== FUNÇÃO PARA FORMATAR MOEDA ==========
    const formatCurrency = (value) => {
        return `${value.toLocaleString()} Kz`;
    };
    
    // ========== FORMATAR DÍVIDA ==========
    const formatDebt = (debt) => {
        if (debt <= 0) {
            return '<span class="debt-zero">Sem divida</span>';
        }
        return `<span class="debt-positive">${debt.toLocaleString()} Kz</span>`;
    };
    
    // ========== FORMATAR STATUS (3 estados com ênfase) ==========
    const formatStatus = (debt, totalValue, paidValue) => {
        if (debt <= 0) {
            return '<span class="status-badge status-paid"><i class="fas fa-check-circle"></i> Pago</span>';
        } else if (paidValue === 0) {
            return '<span class="status-badge status-pending"><i class="fas fa-exclamation-circle"></i> Pendente</span>';
        } else {
            return '<span class="status-badge status-partial"><i class="fas fa-chart-line"></i> Parcial</span>';
        }
    };
    
    // ========== FUNÇÃO PARA CARREGAR CONSULTAS ==========
    async function loadConsultations() {
        try {
            const { data: consultations, error } = await supabaseClient
                .from('consultations')
                .select('*')
                .order('date', { ascending: false });
            
            if (error) throw error;
            
            console.log(`✅ Carregadas ${consultations?.length || 0} consultas`);
            
            const stats = calculateStats(consultations || []);
            updateSummaryCards(stats);
            renderTodayConsultations(consultations || []);
            
            return consultations;
            
        } catch (error) {
            console.error('❌ Erro:', error);
            return [];
        }
    }
    
    // ========== CALCULAR ESTATÍSTICAS ==========
    function calculateStats(consultations) {
        const today = new Date().toISOString().split('T')[0];
        const todayConsultations = consultations.filter(c => c.date === today);
        
        let totalBilled = 0;
        let totalReceived = 0;
        
        consultations.forEach(consult => {
            totalBilled += consult.total_value || 0;
            totalReceived += consult.paid_value || 0;
        });
        
        return {
            totalPatients: todayConsultations.length,
            totalBilled: totalBilled,
            totalReceived: totalReceived,
            totalDebt: totalBilled - totalReceived
        };
    }
    
    // ========== ATUALIZAR CARDS ==========
    function updateSummaryCards(stats) {
        if (totalPatientsEl) totalPatientsEl.textContent = stats.totalPatients;
        if (totalBilledEl) totalBilledEl.textContent = formatCurrency(stats.totalBilled);
        if (totalReceivedEl) totalReceivedEl.textContent = formatCurrency(stats.totalReceived);
        if (totalDebtEl) totalDebtEl.textContent = formatCurrency(stats.totalDebt);
        
        console.log('📊 Estatísticas:', stats);
    }
    
    // ========== RENDERIZAR CONSULTAS DE HOJE ==========
    function renderTodayConsultations(consultations) {
        if (!todayConsultationsBody) return;
        
        const today = new Date().toISOString().split('T')[0];
        const todayItems = consultations.filter(item => item.date === today);
        
        if (todayItems.length === 0) {
            todayConsultationsBody.innerHTML = `
                <tr>
                    <td colspan="6" class="empty-state">
                        <i class="fas fa-calendar-day"></i>
                        Nenhuma consulta registrada para hoje
                    </td>
                </tr>
            `;
            return;
        }
        
        todayConsultationsBody.innerHTML = '';
        
        todayItems.forEach(item => {
            const row = document.createElement('tr');
            const totalValue = item.total_value || 0;
            const paidValue = item.paid_value || 0;
            const debt = totalValue - paidValue;
            
            row.innerHTML = `
                <td><strong>${escapeHtml(item.patient_name)}</strong></td>
                <td>${formatDate(item.date)}</td>
                <td>${formatCurrency(totalValue)}</td>
                <td>${formatCurrency(paidValue)}</td>
                <td>${formatDebt(debt)}</td>
                <td>${formatStatus(debt, totalValue, paidValue)}</td>
            `;
            
            todayConsultationsBody.appendChild(row);
        });
        
        console.log(`📋 ${todayItems.length} consultas de hoje`);
    }
    
    // ========== FUNÇÕES AUXILIARES ==========
    function formatDate(dateString) {
        if (!dateString) return '---';
        const date = new Date(dateString);
        return date.toLocaleDateString('pt-BR');
    }
    
    function escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    // ========== INICIALIZAR ==========
    await loadConsultations();
    
    // Atualizar a cada 30 segundos
    setInterval(() => {
        console.log('🔄 Atualizando automática...');
        loadConsultations();
    }, 30000);
    
    console.log('✅ Dashboard pronto!');
});