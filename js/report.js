
document.addEventListener('DOMContentLoaded', () => {
    if (document.body.dataset.page === 'report') {
        initReport();
    }
});

async function initReport() {
    const today = new Date().toISOString().split('T')[0];

    try {
        // 1. Busca os dados do dia para o Relatório
        const { data, error } = await supabaseClient
            .from('consultations')
            .select('*')
            .eq('date', today);

        if (error) throw error;

        // 2. Atualiza os cards do Relatório
        renderReportSummary(data);

        // 3. Configura o botão de Download
        const downloadBtn = document.getElementById('downloadReport');
        downloadBtn.onclick = () => exportToCSV(data);

    } catch (err) {
        console.error("Erro no relatório:", err.message);
    }
}

function renderReportSummary(data) {
    let billed = 0;
    let received = 0;
    let debt = 0;

    data.forEach(item => {
        const total = parseFloat(item.total_value) || 0;
        const paid = parseFloat(item.paid_value) || 0;
        billed += total;
        received += paid;
        debt += (total - paid);
    });

    document.getElementById('reportTotalConsultations').textContent = data.length;
    document.getElementById('reportBilled').textContent = formatCurrency(billed);
    document.getElementById('reportReceived').textContent = formatCurrency(received);
    document.getElementById('reportDebt').textContent = formatCurrency(debt);
}

// Função para Gerar e Baixar o ficheiro CSV
function exportToCSV(data) {
    if (data.length === 0) {
        alert("Não há dados para exportar hoje.");
        return;
    }

    // Cabeçalhos do arquivo
    const headers = ["Paciente", "Médico", "Data", "Valor Total (Kz)", "Valor Pago (Kz)", "Dívida (Kz)"];

    // Mapeia os dados para linhas
    const rows = data.map(c => [
        c.patient_name,
        c.doctor_name,
        c.date,
        c.total_value,
        c.paid_value,
        (c.total_value - c.paid_value)
    ]);

    // Constrói o conteúdo CSV
    let csvContent = "data:text/csv;charset=utf-8,"
        + headers.join(",") + "\n"
        + rows.map(e => e.join(",")).join("\n");

    // Cria o link de download
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Relatorio_Medico_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);

    link.click(); // Dispara o download
    document.body.removeChild(link);
}

// Helper de Moeda
function formatCurrency(val) {
    return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
        .replace('R$', '') + ' Kz'; // Ajuste para Kwanza
}