let listaConsultas = [];

window.onload = function () {
    carregarConsultas();
};

function mudarAba(nomeAba) {
    document.querySelectorAll('.aba-btn').forEach(btn => {
        btn.classList.toggle('ativa', btn.getAttribute('onclick').includes(`'${nomeAba}'`));
    });
    document.querySelectorAll('.secao-aba').forEach(sec => {
        sec.classList.toggle('ativa', sec.id === `aba-${nomeAba}`);
    });
}

/** Evita que nomes e e-mails digitados por pacientes virem HTML na tela da profissional. */
function esc(valor) {
    const div = document.createElement('div');
    div.textContent = valor ?? '';
    return div.innerHTML.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

async function carregarConsultas() {
    try {
        const res = await fetch('/profissional/agendamentos');
        
        if (res.status === 401 || res.status === 403) {
            window.location.href = '/login-profissional';
            return;
        }

        if (!res.ok) throw new Error("Erro na requisição");

        listaConsultas = await res.json();

        // Atualização segura do cabeçalho com verificação de nulidade
        const elemProfEmail = document.getElementById('profEmail');
        if (elemProfEmail && listaConsultas.length > 0 && listaConsultas[0].email_profissional) {
            const prof = listaConsultas[0];
            const infoProf = prof.profissional_nome 
                ? `${prof.profissional_nome} (${prof.email_profissional})` 
                : prof.email_profissional;
            
            elemProfEmail.textContent = infoProf;
        }

        renderizarTabelaAgenda();
        popularSelectPacientes();
    } catch (erro) {
        console.error("Erro ao carregar agendamentos:", erro);
        const tbody = document.getElementById('tabelaAgenda');
        if (tbody) {
            tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;">Erro ao carregar dados do servidor.</td></tr>`;
        }
    }
}

function renderizarTabelaAgenda() {
    const tbody = document.getElementById('tabelaAgenda');
    if (!tbody) return;

    const filtroData = document.getElementById('filtroData')?.value;

    let filtrados = [...listaConsultas];

    if (filtroData) {
        filtrados = filtrados.filter(c => c.data_agendamento === filtroData);
    }

    if (filtrados.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color: gray;">Nenhuma consulta encontrada para este profissional.</td></tr>`;
        return;
    }

    tbody.innerHTML = filtrados.map(c => {
        const status = String(c.status);
        const statusLower = status.toLowerCase();
        const isEncerrada = statusLower.startsWith('cancelad') || statusLower === 'realizada';
        const isOnline = String(c.tipo_atendimento).toLowerCase() === 'online';
        const badgeModalidade = isOnline
            ? `<span class="badge badge-online"><i class="fa-solid fa-video"></i> Online</span>`
            : `<span class="badge badge-presencial"><i class="fa-solid fa-building"></i> Presencial</span>`;

        let classeStatus = 'badge-agendado';
        if (statusLower === 'realizada') classeStatus = 'badge-realizada';
        if (statusLower.startsWith('cancelad')) classeStatus = 'badge-cancelada';
        const badgeStatus = `<span class="badge ${classeStatus}">${esc(status)}</span>`;

        const botaoSala = isOnline && !isEncerrada
            ? `<button type="button" class="btn-meet" data-sala-id="${c.id_agendamento}" data-sala-nome="${esc(c.nome_paciente)}"><i class="fa-solid fa-video"></i> Iniciar videochamada</button>`
            : `<span style="font-size:11px; color:#666;">${isOnline ? '' : esc(c.endereco_profissional || 'Presencial')}</span>`;

        const botaoConfirmar = statusLower === 'agendado'
            ? `<button type="button" class="btn-acao" data-status-id="${c.id_agendamento}" data-status-valor="Confirmado"><i class="fa-solid fa-check"></i> Confirmar</button>` : '';
        const botaoCancelar = !isEncerrada
            ? `<button type="button" class="btn-acao" data-status-id="${c.id_agendamento}" data-status-valor="Cancelado"><i class="fa-solid fa-xmark"></i> Cancelar</button>` : '';

        return `
            <tr>
                <td>
                    <strong>${esc(c.nome_paciente || 'Paciente')}</strong><br>
                    <small>${esc(c.email_paciente)}</small><br>
                    <small>Tel: ${esc(c.telefone_paciente || 'Não informado')}</small>
                </td>
                <td>
                    <i class="fa-regular fa-calendar"></i> ${esc(c.data_formatada)}<br>
                    <i class="fa-regular fa-clock"></i> ${esc(c.horario)}
                </td>
                <td>${badgeModalidade}</td>
                <td>${badgeStatus}</td>
                <td>
                    ${botaoSala}
                    ${botaoConfirmar}
                    ${botaoCancelar}
                    <button type="button" class="btn-acao" style="margin-top:4px;" data-atender-id="${c.id_agendamento}" data-atender-email="${esc(c.email_paciente)}" data-atender-nome="${esc(c.nome_paciente)}">
                        <i class="fa-solid fa-notes-medical"></i> Atender / Prontuário
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function limparFiltroData() {
    const campoFiltro = document.getElementById('filtroData');
    if (campoFiltro) campoFiltro.value = '';
    renderizarTabelaAgenda();
}

function popularSelectPacientes() {
    const select = document.getElementById('selectPaciente');
    if (!select) return;

    const pacientesUnicos = {};

    listaConsultas.forEach(c => {
        if (c.email_paciente && !pacientesUnicos[c.email_paciente]) {
            pacientesUnicos[c.email_paciente] = c.nome_paciente || c.email_paciente;
        }
    });

    select.innerHTML = '<option value="">Selecione o Paciente...</option>' +
        Object.keys(pacientesUnicos).map(email =>
            `<option value="${esc(email)}">${esc(pacientesUnicos[email])} (${esc(email)})</option>`
        ).join('');
}

function abrirAtendimento(email, nome, idAgendamento) {
    mudarAba('prontuarios');
    const select = document.getElementById('selectPaciente');
    if (select) select.value = email;
    
    const inputId = document.getElementById('prontuarioAgendamentoId');
    if (inputId) inputId.value = idAgendamento;
    
    carregarHistoricoProntuario();
}

async function salvarProntuario() {
    const select = document.getElementById('selectPaciente');
    const email = select ? select.value : '';
    const nome = select?.options[select.selectedIndex]?.text.split(' (')[0] || "Paciente";
    const anamnese = document.getElementById('txtAnamnese')?.value.trim();
    const conduta = document.getElementById('txtConduta')?.value.trim();
    const idAgendamento = document.getElementById('prontuarioAgendamentoId')?.value;

    if (!email || !anamnese) {
        alert("Selecione um paciente e preencha o campo de Anamnese.");
        return;
    }

    try {
        const res = await fetch('/profissional/prontuario', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email_paciente: email,
                nome_paciente: nome,
                anamnese: anamnese,
                conduta: conduta,
                id_agendamento: idAgendamento || null
            })
        });

        const data = await res.json();
        if (data.ok) {
            alert(data.mensagem);
            if (document.getElementById('txtAnamnese')) document.getElementById('txtAnamnese').value = '';
            if (document.getElementById('txtConduta')) document.getElementById('txtConduta').value = '';
            if (document.getElementById('prontuarioAgendamentoId')) document.getElementById('prontuarioAgendamentoId').value = '';
            carregarConsultas();
            carregarHistoricoProntuario();
        } else {
            alert(data.erro || "Falha ao salvar o prontuário.");
        }
    } catch (e) {
        console.error("Erro ao salvar:", e);
        alert("Erro ao conectar com o servidor.");
    }
}

async function carregarHistoricoProntuario() {
    const select = document.getElementById('selectPaciente');
    const email = select ? select.value : '';
    const container = document.getElementById('containerHistorico');

    if (!container) return;

    if (!email) {
        container.innerHTML = `<p style="font-size: 13px; color: gray;">Selecione um paciente acima para visualizar o histórico.</p>`;
        return;
    }

    try {
        const res = await fetch(`/profissional/prontuario/${encodeURIComponent(email)}`);
        const historico = await res.json();

        if (historico.length === 0) {
            container.innerHTML = `<p style="font-size: 13px; color: gray;">Nenum registro de prontuário encontrado para este paciente.</p>`;
            return;
        }

        container.innerHTML = `
            <table class="tabela">
                <thead>
                    <tr>
                        <th>Data do Atendimento</th>
                        <th>Anamnese</th>
                        <th>Conduta / Prescrição</th>
                    </tr>
                </thead>
                <tbody>
                    ${historico.map(h => `
                        <tr>
                            <td><strong>${h.data_formatada}</strong></td>
                            <td>${h.anamnese}</td>
                            <td>${h.conduta || 'Nenhuma.'}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (e) {
        console.error("Erro ao carregar prontuários:", e);
        container.innerHTML = `<p style="color: red; font-size: 13px;">Erro ao buscar prontuários.</p>`;
    }
}