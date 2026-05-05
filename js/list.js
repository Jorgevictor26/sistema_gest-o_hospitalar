document.addEventListener('DOMContentLoaded', () => {
    if (document.body.dataset.page === 'list') {
        initList();
    }
});

let consultationToDelete = null; // Armazena temporariamente o ID para apagar

async function initList() {
    const listBody = document.getElementById('consultationList');
    const filterInput = document.getElementById('filterDate');
    const clearBtn = document.getElementById('clearFilter');
    const modal = document.getElementById('confirmModal');

    // 1. Função principal de carregar dados
    const loadConsultations = async (filterDate = null) => {
        try {
            let query = supabaseClient.from('consultations').select('*').order('date', { ascending: false });

            if (filterDate) {
                query = query.eq('date', filterDate);
            }

            const { data, error } = await query;
            if (error) throw error;

            renderList(data);
        } catch (err) {
            console.error("Erro ao listar:", err.message);
        }
    };

    // 2. Função para formatar status (3 estados)
    const getStatusInfo = (total, paid) => {
        const debt = total - paid;
        
        if (debt <= 0) {
            return {
                text: 'Pago',
                class: 'status-paid',
                icon: '<i class="fas fa-check-circle"></i>'
            };
        } else if (paid === 0) {
            return {
                text: 'Pendente',
                class: 'status-pending',
                icon: '<i class="fas fa-exclamation-circle"></i>'
            };
        } else {
            return {
                text: 'Parcial',
                class: 'status-partial',
                icon: '<i class="fas fa-chart-line"></i>'
            };
        }
    };

    // 3. Função para formatar dívida
    const formatDebt = (debt) => {
        if (debt <= 0) {
            return '<span class="debt-zero">Sem dívida</span>';
        }
        return `<span class="debt-positive">${formatCurrency(debt)}</span>`;
    };

    // 4. Renderizar a tabela
    const renderList = (data) => {
        if (!data || data.length === 0) {
            listBody.innerHTML = `<tr><td colspan="7" class="empty-state">Nenhuma consulta encontrada.</td></tr>`;
            return;
        }

        listBody.innerHTML = data.map(c => {
            const total = c.total_value || 0;
            const paid = c.paid_value || 0;
            const debt = total - paid;
            
            const statusInfo = getStatusInfo(total, paid);
            const formattedDebt = formatDebt(debt);

            return `
                <tr>
                    <td>
                        <strong>${escapeHtml(c.patient_name)}</strong>
                        <br>
                        <small style="color:var(--text-muted)">Médico: ${escapeHtml(c.doctor_name || 'Não atribuído')}</small>
                    </td>
                    <td>${new Date(c.date).toLocaleDateString('pt-BR')}</td>
                    <td>${formatCurrency(total)}</td>
                    <td>${formatCurrency(paid)}</td>
                    <td class="debt-value">${formattedDebt}</td>
                    <td>
                        <span class="status-badge ${statusInfo.class}">
                            ${statusInfo.icon} ${statusInfo.text}
                        </span>
                    </td>
                    <td>
                        <div style="display:flex; gap: 8px;">
                            <button onclick="openDeleteModal('${c.id}')" class="btn btn-secondary" title="Eliminar" style="color: var(--danger); padding: 5px 10px;">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    };

    // 5. Filtros
    if (filterInput) {
        filterInput.addEventListener('change', (e) => loadConsultations(e.target.value));
    }
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            filterInput.value = '';
            loadConsultations();
        });
    }

    // 6. Lógica do Modal de Eliminação
    window.openDeleteModal = (id) => {
        consultationToDelete = id;
        if (modal) modal.classList.remove('hidden');
    };

    if (document.getElementById('cancelDelete')) {
        document.getElementById('cancelDelete').onclick = () => {
            if (modal) modal.classList.add('hidden');
            consultationToDelete = null;
        };
    }

    if (document.getElementById('confirmDelete')) {
        document.getElementById('confirmDelete').onclick = async () => {
            if (!consultationToDelete) return;

            try {
                const { error } = await supabaseClient
                    .from('consultations')
                    .delete()
                    .eq('id', consultationToDelete);

                if (error) throw error;

                if (modal) modal.classList.add('hidden');
                loadConsultations(filterInput ? filterInput.value : null);
                showFeedback('✅ Consulta eliminada com sucesso!', 'success');
            } catch (err) {
                console.error("Erro ao eliminar:", err);
                showFeedback('❌ Erro ao eliminar registo.', 'error');
            }
        };
    }

    // 7. Função auxiliar para escape HTML
    function escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // 8. Feedback visual
    function showFeedback(message, type = 'success') {
        const existingFeedback = document.querySelector('.feedback-floating');
        if (existingFeedback) existingFeedback.remove();
        
        const feedback = document.createElement('div');
        feedback.className = `feedback-floating feedback-${type}`;
        feedback.innerHTML = `
            <div class="feedback-content">
                <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
                <span>${message}</span>
            </div>
        `;
        document.body.appendChild(feedback);
        setTimeout(() => feedback.classList.add('show'), 10);
        setTimeout(() => {
            feedback.classList.remove('show');
            setTimeout(() => feedback.remove(), 300);
        }, 3000);
    }

    // Carregamento inicial
    loadConsultations();
}

// Helper de Moeda (Kwanza)
function formatCurrency(val) {
    return val.toLocaleString('pt-PT', { style: 'currency', currency: 'AOA' }).replace('AOA', 'Kz');
}