
const {
Client,
GatewayIntentBits,
EmbedBuilder,
SlashCommandBuilder,
REST,
Routes
} = require('discord.js');

const { token, clientId } = require('./config');

const client = new Client({
    intents: [GatewayIntentBits.Guilds]
});

let fila = [];
let ranking = {};

const commands = [
    new SlashCommandBuilder()
        .setName('entrar')
        .setDescription('Entrar na fila'),

    new SlashCommandBuilder()
        .setName('sair')
        .setDescription('Sair da fila'),

    new SlashCommandBuilder()
        .setName('fila')
        .setDescription('Ver fila'),

    new SlashCommandBuilder()
        .setName('iniciarpartida')
        .setDescription('Iniciar partida'),

    new SlashCommandBuilder()
        .setName('ranking')
        .setDescription('Ver ranking'),

    new SlashCommandBuilder()
        .setName('ping')
        .setDescription('Ver ping do bot')
].map(c => c.toJSON());

const rest = new REST({ version: '10' }).setToken(token);

(async () => {
    try {
        await rest.put(
            Routes.applicationCommands(clientId),
            { body: commands }
        );

        console.log('Comandos registrados');
    } catch (err) {
        console.log(err);
    }
})();

client.once('ready', () => {
    console.log(`ONLINE: ${client.user.tag}`);
});

client.on('interactionCreate', async interaction => {

    if (!interaction.isChatInputCommand()) return;

    const user = interaction.user.username;

    if (interaction.commandName === 'ping') {
        return interaction.reply(`🏓 Pong: ${client.ws.ping}ms`);
    }

    if (interaction.commandName === 'entrar') {

        if (fila.includes(user)) {
            return interaction.reply({
                content: 'Você já está na fila.',
                ephemeral: true
            });
        }

        fila.push(user);

        const embed = new EmbedBuilder()
            .setTitle('🎮 NOVA ENTRADA NA FILA')
            .setDescription(`**${user}** entrou na fila.`)
            .addFields(
                { name: 'Jogadores', value: `${fila.length}`, inline: true }
            )
            .setFooter({ text: 'Elite Org System' })
            .setTimestamp();

        return interaction.reply({ embeds: [embed] });
    }

    if (interaction.commandName === 'sair') {

        fila = fila.filter(u => u !== user);

        return interaction.reply(`❌ ${user} saiu da fila.`);
    }

    if (interaction.commandName === 'fila') {

        const embed = new EmbedBuilder()
            .setTitle('📋 FILA ATUAL')
            .setDescription(
                fila.length > 0
                ? fila.map((u, i) => `#${i+1} • ${u}`).join('\n')
                : 'Fila vazia.'
            )
            .setFooter({ text: 'Sistema Premium' })
            .setTimestamp();

        return interaction.reply({ embeds: [embed] });
    }

    if (interaction.commandName === 'iniciarpartida') {

        if (fila.length < 2) {
            return interaction.reply('Jogadores insuficientes.');
        }

        const jogadores = fila.splice(0, 2);

        jogadores.forEach(j => {
            if (!ranking[j]) ranking[j] = 0;
            ranking[j] += 1;
        });

        const embed = new EmbedBuilder()
            .setTitle('🔥 PARTIDA INICIADA')
            .setDescription(
                `⚔️ ${jogadores[0]} VS ${jogadores[1]}`
            )
            .addFields(
                { name: 'Status', value: 'Em andamento', inline: true }
            )
            .setFooter({ text: 'Elite Match System' })
            .setTimestamp();

        return interaction.reply({ embeds: [embed] });
    }

    if (interaction.commandName === 'ranking') {

        const ordenado = Object.entries(ranking)
            .sort((a,b) => b[1]-a[1])
            .slice(0, 10);

        const texto = ordenado.length > 0
            ? ordenado.map((u,i) =>
                `🏆 #${i+1} ${u[0]} - ${u[1]} pts`
              ).join('\n')
            : 'Sem ranking ainda.';

        const embed = new EmbedBuilder()
            .setTitle('🏅 RANKING')
            .setDescription(texto)
            .setFooter({ text: 'Elite Ranking' })
            .setTimestamp();

        return interaction.reply({ embeds: [embed] });
    }

});

client.login(token);
