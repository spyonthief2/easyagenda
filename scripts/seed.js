import { db } from '../src/db/index.js';
import { users, locations, roomTypes, rooms, bookings, holidays } from '../src/db/schema.js';
import bcrypt from 'bcryptjs';

async function seed() {
  console.log('🌱 Iniciando seed do banco de dados...');

  try {
    // Limpar dados existentes
    console.log('🧹 Limpando dados existentes...');
    await db.delete(bookings);
    await db.delete(rooms);
    await db.delete(roomTypes);
    await db.delete(locations);
    await db.delete(users);
    await db.delete(holidays);

    // Criar usuários
    console.log('👥 Criando usuários...');
    const hashedPassword = await bcrypt.hash('123456', 10);
    
    const [admin] = await db.insert(users).values({
      email: 'admin@easyagenda.com',
      name: 'Administrador',
      password: hashedPassword,
      role: 'admin',
      department: 'TI',
      phone: '(11) 99999-9999',
    }).returning();

    const [user1] = await db.insert(users).values({
      email: 'joao@empresa.com',
      name: 'João Silva',
      password: hashedPassword,
      role: 'user',
      department: 'Vendas',
      phone: '(11) 88888-8888',
    }).returning();

    const [user2] = await db.insert(users).values({
      email: 'maria@empresa.com',
      name: 'Maria Santos',
      password: hashedPassword,
      role: 'user',
      department: 'Marketing',
      phone: '(11) 77777-7777',
    }).returning();

    const [maintenance] = await db.insert(users).values({
      email: 'manutencao@empresa.com',
      name: 'Equipe Manutenção',
      password: hashedPassword,
      role: 'maintenance',
      department: 'Facilities',
      phone: '(11) 66666-6666',
    }).returning();

    // Criar localizações
    console.log('📍 Criando localizações...');
    const [location1] = await db.insert(locations).values({
      name: 'Sede Principal',
      address: 'Av. Paulista, 1000 - São Paulo, SP',
      description: 'Prédio principal da empresa',
    }).returning();

    const [location2] = await db.insert(locations).values({
      name: 'Filial Norte',
      address: 'Rua das Flores, 500 - São Paulo, SP',
      description: 'Filial da zona norte',
    }).returning();

    // Criar tipos de sala
    console.log('🏷️ Criando tipos de sala...');
    const [meetingRoomType] = await db.insert(roomTypes).values({
      name: 'Sala de Reunião',
      description: 'Sala para reuniões e apresentações',
      color: '#3B82F6',
    }).returning();

    const [trainingRoomType] = await db.insert(roomTypes).values({
      name: 'Sala de Treinamento',
      description: 'Sala para treinamentos e workshops',
      color: '#10B981',
    }).returning();

    const [auditoriumType] = await db.insert(roomTypes).values({
      name: 'Auditório',
      description: 'Espaço para grandes eventos',
      color: '#8B5CF6',
    }).returning();

    // Criar salas
    console.log('🏢 Criando salas...');
    const rooms_data = [
      {
        name: 'Sala Alpha',
        description: 'Sala de reunião com capacidade para 8 pessoas',
        capacity: 8,
        locationId: location1.id,
        roomTypeId: meetingRoomType.id,
        equipment: JSON.stringify(['TV 55"', 'Projetor', 'Quadro branco', 'Sistema de áudio']),
      },
      {
        name: 'Sala Beta',
        description: 'Sala de reunião com capacidade para 12 pessoas',
        capacity: 12,
        locationId: location1.id,
        roomTypeId: meetingRoomType.id,
        equipment: JSON.stringify(['TV 65"', 'Sistema de videoconferência', 'Quadro branco']),
      },
      {
        name: 'Sala Gamma',
        description: 'Sala de treinamento com capacidade para 20 pessoas',
        capacity: 20,
        locationId: location1.id,
        roomTypeId: trainingRoomType.id,
        equipment: JSON.stringify(['Projetor 4K', 'Sistema de som', 'Flipchart', 'Computador']),
      },
      {
        name: 'Auditório Principal',
        description: 'Auditório para grandes eventos',
        capacity: 100,
        locationId: location1.id,
        roomTypeId: auditoriumType.id,
        equipment: JSON.stringify(['Sistema de som profissional', 'Projetor 4K', 'Palco', 'Iluminação']),
      },
      {
        name: 'Sala Norte 1',
        description: 'Sala de reunião na filial norte',
        capacity: 6,
        locationId: location2.id,
        roomTypeId: meetingRoomType.id,
        equipment: JSON.stringify(['TV 50"', 'Quadro branco']),
      },
    ];

    const createdRooms = await db.insert(rooms).values(rooms_data).returning();

    // Criar alguns agendamentos de exemplo
    console.log('📅 Criando agendamentos de exemplo...');
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const nextWeek = new Date(now);
    nextWeek.setDate(nextWeek.getDate() + 7);

    await db.insert(bookings).values([
      {
        title: 'Reunião de Planejamento',
        description: 'Reunião mensal de planejamento estratégico',
        startTime: new Date(tomorrow.setHours(9, 0, 0, 0)),
        endTime: new Date(tomorrow.setHours(11, 0, 0, 0)),
        userId: user1.id,
        roomId: createdRooms[0].id,
        attendees: 6,
        notes: 'Trazer relatórios mensais',
      },
      {
        title: 'Treinamento de Vendas',
        description: 'Treinamento sobre novas técnicas de vendas',
        startTime: new Date(nextWeek.setHours(14, 0, 0, 0)),
        endTime: new Date(nextWeek.setHours(17, 0, 0, 0)),
        userId: user2.id,
        roomId: createdRooms[2].id,
        attendees: 15,
        notes: 'Material será fornecido',
      },
    ]);

    // Criar feriados
    console.log('🎉 Criando feriados...');
    const currentYear = new Date().getFullYear();
    await db.insert(holidays).values([
      {
        name: 'Ano Novo',
        date: new Date(currentYear, 0, 1),
        isRecurring: true,
      },
      {
        name: 'Tiradentes',
        date: new Date(currentYear, 3, 21),
        isRecurring: true,
      },
      {
        name: 'Dia do Trabalhador',
        date: new Date(currentYear, 4, 1),
        isRecurring: true,
      },
      {
        name: 'Independência do Brasil',
        date: new Date(currentYear, 8, 7),
        isRecurring: true,
      },
      {
        name: 'Nossa Senhora Aparecida',
        date: new Date(currentYear, 9, 12),
        isRecurring: true,
      },
      {
        name: 'Finados',
        date: new Date(currentYear, 10, 2),
        isRecurring: true,
      },
      {
        name: 'Proclamação da República',
        date: new Date(currentYear, 10, 15),
        isRecurring: true,
      },
      {
        name: 'Natal',
        date: new Date(currentYear, 11, 25),
        isRecurring: true,
      },
    ]);

    console.log('✅ Seed concluído com sucesso!');
    console.log('📊 Dados criados:');
    console.log(`   - ${4} usuários`);
    console.log(`   - ${2} localizações`);
    console.log(`   - ${3} tipos de sala`);
    console.log(`   - ${5} salas`);
    console.log(`   - ${2} agendamentos`);
    console.log(`   - ${8} feriados`);
    console.log('');
    console.log('🔑 Credenciais de acesso:');
    console.log('   Admin: admin@easyagenda.com / 123456');
    console.log('   Usuário: joao@empresa.com / 123456');
    console.log('   Usuário: maria@empresa.com / 123456');
    console.log('   Manutenção: manutencao@empresa.com / 123456');

  } catch (error) {
    console.error('❌ Erro durante o seed:', error);
    process.exit(1);
  }
}

seed();

