// Aguardar DOM carregar
document.addEventListener('DOMContentLoaded', () => {
    
    console.log('🚀 Inicializando sistema...');
    
    // ========== ELEMENTOS DO DOM ==========
    const proceduresList = document.getElementById('proceduresList');
    const addProcedureBtn = document.getElementById('addProcedure');
    const consultationForm = document.getElementById('consultationForm');
    const resetFormBtn = document.getElementById('resetForm');
    
    // Elementos de valores pagos - IMPORTANTE: Buscar o input correto
    const paidInput = document.querySelector('.small-input input');
    const totalBoldElement = document.querySelector('.total-bold');
    const totalValueText = document.getElementById('totalValueText');
    const missingValueEl = document.getElementById('missingValue');
    const currentStatus = document.getElementById('currentStatus');
    
    console.log('Inputs encontrados:', { 
        paidInput: !!paidInput, 
        totalBoldElement: !!totalBoldElement,
        totalValueText: !!totalValueText,
        missingValueEl: !!missingValueEl
    });
    
    // ========== FUNÇÃO PARA CRIAR LINHA DE PROCEDIMENTO ==========
    function createProcedureRow(nome = '', valor = '') {
        const row = document.createElement('div');
        row.className = 'procedure-row';
        row.innerHTML = `
            <input type="text" placeholder="Nome do procedimento" class="input-name" value="${nome.replace(/"/g, '&quot;')}">
            <div class="input-with-unit">
                <input type="number" placeholder="0" class="input-val" value="${valor}" step="1000">
                <span class="unit">Kz</span>
            </div>
            <button type="button" class="btn-remove-item" title="Remover">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        // Evento para remover linha
        const removeBtn = row.querySelector('.btn-remove-item');
        removeBtn.addEventListener('click', (e) => {
            e.preventDefault();
            row.remove();
            calculateTotals();
        });
        
        // Evento para recalcular ao digitar valor
        const valorInput = row.querySelector('.input-val');
        valorInput.addEventListener('input', () => calculateTotals());
        valorInput.addEventListener('change', () => calculateTotals());
        
        // Evento para nome do procedimento (apenas para debug)
        const nomeInput = row.querySelector('.input-name');
        nomeInput.addEventListener('input', () => {
            console.log('Procedimento:', nomeInput.value);
        });
        
        return row;
    }
    
    // ========== FUNÇÃO PARA CALCULAR TOTAIS ==========
    function calculateTotals() {
        console.log('🔄 Calculando totais...');
        
        // Calcular total dos procedimentos
        let totalProcedures = 0;
        const allValues = document.querySelectorAll('.input-val');
        
        allValues.forEach(input => {
            let val = parseFloat(input.value);
            if (!isNaN(val) && val > 0) {
                totalProcedures += val;
            }
        });
        
        // Valor pago (buscar de forma correta)
        let paidValue = 0;
        if (paidInput) {
            paidValue = parseFloat(paidInput.value) || 0;
        } else {
            console.error('❌ Input de valor pago não encontrado!');
        }
        
        // Valor em falta (não pode ser negativo)
        const missingValue = Math.max(0, totalProcedures - paidValue);
        
        console.log(`💵 Total: ${totalProcedures} | Pago: ${paidValue} | Falta: ${missingValue}`);
        
        // Atualizar UI - Total dos procedimentos
        if (totalBoldElement) {
            totalBoldElement.textContent = `${totalProcedures.toLocaleString()} Kz`;
        }
        
        // Atualizar Total Value Text
        if (totalValueText) {
            totalValueText.textContent = `${totalProcedures.toLocaleString()} Kz`;
        } else {
            console.warn('Elemento totalValueText não encontrado');
        }
        
        // Atualizar Missing Value
        if (missingValueEl) {
            missingValueEl.textContent = `${missingValue.toLocaleString()} Kz`;
        }
        
        // Atualizar Status
        if (currentStatus) {
            if (totalProcedures === 0) {
                currentStatus.textContent = 'Sem procedimentos';
                currentStatus.className = 'status-badge status-pending';
            } else if (missingValue === 0 && totalProcedures > 0) {
                currentStatus.textContent = 'Pago ✅';
                currentStatus.className = 'status-badge status-success';
            } else {
                currentStatus.textContent = 'Pendente ⏳';
                currentStatus.className = 'status-badge status-pending';
            }
        }
    }
    
    // ========== FUNÇÃO PARA MOSTRAR FEEDBACK ==========
    function showFeedback(message, type = 'success') {
        // Remover feedback existente
        const oldFeedback = document.querySelector('.feedback-floating');
        if (oldFeedback) oldFeedback.remove();
        
        // Criar novo feedback
        const feedback = document.createElement('div');
        feedback.className = `feedback-floating feedback-${type}`;
        feedback.innerHTML = `
            <div class="feedback-content">
                <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
                <span>${message}</span>
            </div>
        `;
        
        document.body.appendChild(feedback);
        
        // Animação de entrada
        setTimeout(() => feedback.classList.add('show'), 10);
        
        // Remover após 3 segundos
        setTimeout(() => {
            feedback.classList.remove('show');
            setTimeout(() => feedback.remove(), 300);
        }, 3000);
    }
    
    // ========== FUNÇÃO PARA RESETAR FORMULÁRIO ==========
    function resetForm() {
        console.log('🔄 Resetando formulário...');
        
        // Limpar campos principais
        const doctorName = document.getElementById('doctorName');
        const patientName = document.getElementById('patientName');
        const patientContact = document.getElementById('patientContact');
        
        if (doctorName) doctorName.value = '';
        if (patientName) patientName.value = '';
        if (patientContact) patientContact.value = '';
        
        // Limpar procedimentos
        if (proceduresList) {
            proceduresList.innerHTML = '';
        }
        
        // Adicionar uma linha vazia
        const firstRow = createProcedureRow();
        proceduresList.appendChild(firstRow);
        
        // Resetar valor pago
        if (paidInput) paidInput.value = '0';
        
        // Recalcular
        calculateTotals();
        
        showFeedback('🧹 Formulário limpo com sucesso!', 'info');
    }
    
    // ========== HANDLE DO SUBMIT ==========
    async function handleSubmit(event) {
        event.preventDefault();
        
        console.log('📝 Enviando formulário...');
        
        // Pegar valores
        const doctorName = document.getElementById('doctorName')?.value.trim();
        const patientName = document.getElementById('patientName')?.value.trim();
        const patientContact = document.getElementById('patientContact')?.value.trim();
        
        // VALIDAÇÕES
        if (!doctorName) {
            showFeedback('⚠️ Preencha o nome do médico responsável', 'error');
            document.getElementById('doctorName')?.focus();
            return;
        }
        
        if (!patientName) {
            showFeedback('⚠️ Preencha o nome do paciente', 'error');
            document.getElementById('patientName')?.focus();
            return;
        }
        
        if (!patientContact) {
            showFeedback('⚠️ Preencha o contacto do paciente', 'error');
            document.getElementById('patientContact')?.focus();
            return;
        }
        
        // Verificar procedimentos
        const procedures = [];
        let totalValue = 0;
        const procedureRows = document.querySelectorAll('.procedure-row');
        
        procedureRows.forEach(row => {
            const name = row.querySelector('.input-name')?.value.trim();
            const value = parseFloat(row.querySelector('.input-val')?.value) || 0;
            
            if (name && value > 0) {
                procedures.push({ name, value });
                totalValue += value;
            }
        });
        
        if (procedures.length === 0 || totalValue === 0) {
            showFeedback('⚠️ Adicione pelo menos um procedimento com valor válido', 'error');
            return;
        }
        
        const paidValue = parseFloat(paidInput?.value) || 0;
        
        if (paidValue > totalValue) {
            showFeedback('⚠️ Valor pago não pode ser maior que o total', 'error');
            return;
        }
        
        // Botão de submit - corrigido para pegar o botão correto
        const submitBtn = event.submitter || document.querySelector('.btn-submit-large, .btn-primary');
        const originalText = submitBtn?.innerHTML;
        
        // Mostrar loading
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> A processar...';
        }
        
        // Preparar dados
        const today = new Date().toISOString().split('T')[0];
        const consultationData = {
            doctor_name: doctorName,
            patient_name: patientName,
            patient_contact: patientContact,
            total_value: totalValue,
            paid_value: paidValue,
            date: today
        };
        
        console.log('📤 Enviando para Supabase:', consultationData);
        
        try {
            const { data, error } = await supabaseClient
                .from('consultations')
                .insert([consultationData])
                .select();
            
            if (error) throw error;
            
            console.log('✅ Sucesso:', data);
            showFeedback('✅ Consulta registada com sucesso!', 'success');
            
            // Resetar apenas após sucesso
            setTimeout(() => resetForm(), 1500);
            
        } catch (error) {
            console.error('❌ Erro detalhado:', error);
            showFeedback(`❌ Erro: ${error.message}`, 'error');
        } finally {
            // Restaurar botão
            if (submitBtn) {
                setTimeout(() => {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalText || 'Registar Consulta';
                }, 2000);
            }
        }
    }
    
    // ========== INICIALIZAR EVENTOS ==========
    
    // Adicionar procedimento
    if (addProcedureBtn) {
        addProcedureBtn.addEventListener('click', () => {
            console.log('➕ Adicionando procedimento...');
            const newRow = createProcedureRow();
            proceduresList.appendChild(newRow);
            calculateTotals();
        });
    }
    
    // Valor pago - Adicionar eventos
    if (paidInput) {
        paidInput.addEventListener('input', () => {
            console.log('💰 Valor pago alterado:', paidInput.value);
            calculateTotals();
        });
        paidInput.addEventListener('change', () => calculateTotals());
    }
    
    // Submit do formulário
    if (consultationForm) {
        consultationForm.addEventListener('submit', handleSubmit);
    }
    
    // Reset do formulário
    if (resetFormBtn) {
        resetFormBtn.addEventListener('click', resetForm);
    }
    
    // Inicializar: criar primeira linha se estiver vazia
    if (proceduresList && proceduresList.children.length === 0) {
        console.log('📝 Criando primeira linha de procedimento...');
        const firstRow = createProcedureRow();
        proceduresList.appendChild(firstRow);
    }
    
    // Adicionar eventos às linhas existentes
    const existingRows = document.querySelectorAll('.procedure-row');
    existingRows.forEach(row => {
        const removeBtn = row.querySelector('.btn-remove-item');
        const valorInput = row.querySelector('.input-val');
        
        if (removeBtn) {
            removeBtn.addEventListener('click', (e) => {
                e.preventDefault();
                row.remove();
                calculateTotals();
            });
        }
        
        if (valorInput) {
            valorInput.addEventListener('input', () => calculateTotals());
            valorInput.addEventListener('change', () => calculateTotals());
        }
    });
    
    // Calcular totais iniciais
    calculateTotals();
    
    console.log('✅ Sistema inicializado com sucesso!');
    console.log('✅ aguardando interação do usuário...');
});