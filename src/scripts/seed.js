import dotenv from 'dotenv';
import { initDatabase, getDatabase } from '../config/database.js';
import { users, locations, roomTypes, rooms, bookings } from '../models/schema.js';
import { hashPassword } from '../utils/auth.js';

dotenv.config();

async function seed() {
  try {
    console.log('🌱 Iniciando seed do banco de dados...');
    
    // Initialize database
    initDatabase();
    const db = getDatabase();
    
    // Create users
    console.log('👥 Criando usuários...');
    const hashedPassword = await hashPassword('123456');
    
    const usersData = [
      {
        email: 'admin@easyagenda.com',
        name: 'Administrador',
        password: hashedPassword,
        role: 'admin',
        department: 'TI',
        phone: '(11) 99999-9999'
      },
      {
        email: 'joao@empresa.com',
        name: 'João Silva',
        password: hashedPassword,
        role: 'user',
        department: 'Vendas',
        phone: '(11) 88888-8888'
      },
      {
        email: 'manutencao@empresa.com',
        name: 'Equipe Manutenção',
        password: hashedPassword,
        role: 'maintenance',
        department: 'Manutenção',
        phone: '(11) 77777-7777'
      },
      {
        email: 'maria@empresa.com',
        name: 'Maria Santos',
        password: hashedPassword,
        role: 'user',
        department: 'Marketing',
        phone: '(11) 66666-6666'
      }
    ];
    
    const createdUsers = await db.insert(users).values(usersData).returning();
    console.log(`✅ ${createdUsers.length} usuários criados`);
    
    // Create locations
    console.log('📍 Criando locais...');
    const locationsData = [
      {
        name: 'Sede Principal',
        address: 'Av. Paulista, 1000 - São Paulo, SP',
        description: 'Prédio principal da empresa'
      },
      {
        name: 'Filial Norte',
        address: 'Rua das Flores, 500 - São Paulo, SP',
        description: 'Filial da zona norte'
      },
      {
        name: 'Centro de Treinamento',
        address: 'Rua do Conhecimento, 200 - São Paulo, SP',
        description: 'Centro dedicado a treinamentos e capacitação'
      }
    ];
    
    const createdLocations = await db.insert(locations).values(locationsData).returning();
    console.log(`✅ ${createdLocations.length} locais criados`);
    
    // Create room types
    console.log('🏷️ Criando tipos de sala...');
    const roomTypesData = [
      {
        name: 'Sala de Reunião',
        description: 'Sala padrão para reuniões',
        color: '#3B82F6'
      },
      {
        name: 'Auditório',
        description: 'Espaço para grandes apresentações',
        color: '#8B5CF6'
      },
      {
        name: 'Sala de Treinamento',
        description: 'Sala equipada para treinamentos',
        color: '#10B981'
      },
      {
        name: 'Sala Executiva',
        description: 'Sala premium para executivos',
        color: '#F59E0B'
      },
      {
        name: 'Coworking',
        description: 'Espaço colaborativo',
        color: '#EF4444'
      }
    ];
    
    const createdRoomTypes = await db.insert(roomTypes).values(roomTypesData).returning();
    console.log(`✅ ${createdRoomTypes.length} tipos de sala criados`);
    
    // Create rooms
    console.log('🚪 Criando salas...');
    const roomsData = [
      {
        name: 'Sala Alpha',
        description: 'Sala de reunião com vista para a cidade',
        capacity: 8,
        locationId: createdLocations[0].id,
        roomTypeId: createdRoomTypes[0].id,
        equipment: JSON.stringify(['Projetor', 'TV 55"', 'Sistema de som', 'Whiteboard'])
      },
      {
        name: 'Sala Beta',
        description: 'Sala de reunião compacta',
        capacity: 4,
        locationId: createdLocations[0].id,
        roomTypeId: createdRoomTypes[0].id,
        equipment: JSON.stringify(['TV 42"', 'Whiteboard'])
      },
      {
        name: 'Auditório Principal',
        description: 'Auditório para grandes eventos',
        capacity: 100,
        locationId: createdLocations[0].id,
        roomTypeId: createdRoomTypes[1].id,
        equipment: JSON.stringify(['Projetor 4K', 'Sistema de som profissional', 'Microfones', 'Iluminação cênica'])
      },
      {
        name: 'Sala de Treinamento 1',
        description: 'Sala equipada para cursos e workshops',
        capacity: 20,
        locationId: createdLocations[2].id,
        roomTypeId: createdRoomTypes[2].id,
        equipment: JSON.stringify(['Projetor', 'Flipchart', 'Sistema de som', 'Computadores'])
      },
      {
        name: 'Sala Executiva',
        description: 'Sala premium para reuniões executivas',
        capacity: 6,
        locationId: createdLocations[0].id,
        roomTypeId: createdRoomTypes[3].id,
        equipment: JSON.stringify(['TV 65"', 'Sistema de videoconferência', 'Mesa executiva', 'Café expresso'])
      },
      {
        name: 'Espaço Coworking',
        description: 'Área colaborativa aberta',
        capacity: 15,
        locationId: createdLocations[1].id,
        roomTypeId: createdRoomTypes[4].id,
        equipment: JSON.stringify(['WiFi de alta velocidade', 'Mesas compartilhadas', 'Café', 'Impressora'])
      },
      {
        name: 'Sala Gamma',
        description: 'Sala de reunião com tecnologia avançada',
        capacity: 10,
        locationId: createdLocations[1].id,
        roomTypeId: createdRoomTypes[0].id,
        equipment: JSON.stringify(['Smart TV', 'Sistema de videoconferência', 'Whiteboard digital'])
      },
      {
        name: 'Sala de Treinamento 2',
        description: 'Segunda sala de treinamento',
        capacity: 16,
        locationId: createdLocations[2].id,
        roomTypeId: createdRoomTypes[2].id,
        equipment: JSON.stringify(['Projetor', 'Flipchart', 'Sistema de som'])
      }
    ];
    
    const createdRooms = await db.insert(rooms).values(roomsData).returning();
    console.log(`✅ ${createdRooms.length} salas criadas`);
    
    // Create sample bookings
    console.log('📅 Criando agendamentos de exemplo...');
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    const bookingsData = [
      {
        title: 'Reunião de Planejamento',
        description: 'Reunião mensal de planejamento estratégico',
        startTime: new Date(today.getTime() + 9 * 60 * 60 * 1000), // 9:00 hoje
        endTime: new Date(today.getTime() + 11 * 60 * 60 * 1000), // 11:00 hoje
        userId: createdUsers[1].id, // João
        roomId: createdRooms[0].id, // Sala Alpha
        status: 'confirmed',
        attendees: 6,
        notes: 'Trazer relatórios mensais'
      },
      {
        title: 'Treinamento de Vendas',
        description: 'Capacitação da equipe de vendas',
        startTime: new Date(today.getTime() + 14 * 60 * 60 * 1000), // 14:00 hoje
        endTime: new Date(today.getTime() + 17 * 60 * 60 * 1000), // 17:00 hoje
        userId: createdUsers[3].id, // Maria
        roomId: createdRooms[3].id, // Sala de Treinamento 1
        status: 'confirmed',
        attendees: 15,
        notes: 'Material de apoio será fornecido'
      },
      {
        title: 'Reunião Executiva',
        description: 'Reunião da diretoria',
        startTime: new Date(today.getTime() + 24 * 60 * 60 * 1000 + 10 * 60 * 60 * 1000), // 10:00 amanhã
        endTime: new Date(today.getTime() + 24 * 60 * 60 * 1000 + 12 * 60 * 60 * 1000), // 12:00 amanhã
        userId: createdUsers[0].id, // Admin
        roomId: createdRooms[4].id, // Sala Executiva
        status: 'confirmed',
        attendees: 5,
        notes: 'Reunião confidencial'
      },
      {
        title: 'Workshop de Inovação',
        description: 'Workshop sobre metodologias ágeis',
        startTime: new Date(today.getTime() + 48 * 60 * 60 * 1000 + 9 * 60 * 60 * 1000), // 9:00 depois de amanhã
        endTime: new Date(today.getTime() + 48 * 60 * 60 * 1000 + 18 * 60 * 60 * 1000), // 18:00 depois de amanhã
        userId: createdUsers[1].id, // João
        roomId: createdRooms[7].id, // Sala de Treinamento 2
        status: 'pending',
        attendees: 12,
        notes: 'Confirmar lista de participantes'
      },
      {
        title: 'Apresentação de Resultados',
        description: 'Apresentação dos resultados trimestrais',
        startTime: new Date(today.getTime() + 72 * 60 * 60 * 1000 + 15 * 60 * 60 * 1000), // 15:00 em 3 dias
        endTime: new Date(today.getTime() + 72 * 60 * 60 * 1000 + 17 * 60 * 60 * 1000), // 17:00 em 3 dias
        userId: createdUsers[3].id, // Maria
        roomId: createdRooms[2].id, // Auditório Principal
        status: 'confirmed',
        attendees: 80,
        notes: 'Transmissão online disponível'
      }
    ];
    
    const createdBookings = await db.insert(bookings).values(bookingsData).returning();
    console.log(`✅ ${createdBookings.length} agendamentos criados`);
    
    console.log('🎉 Seed concluído com sucesso!');
    console.log('\n📋 Resumo:');
    console.log(`👥 Usuários: ${createdUsers.length}`);
    console.log(`📍 Locais: ${createdLocations.length}`);
    console.log(`🏷️ Tipos de sala: ${createdRoomTypes.length}`);
    console.log(`🚪 Salas: ${createdRooms.length}`);
    console.log(`📅 Agendamentos: ${createdBookings.length}`);
    
    console.log('\n🔐 Credenciais de acesso:');
    console.log('Admin: admin@easyagenda.com / 123456');
    console.log('Usuário: joao@empresa.com / 123456');
    console.log('Manutenção: manutencao@empresa.com / 123456');
    console.log('Marketing: maria@empresa.com / 123456');
    
  } catch (error) {
    console.error('❌ Erro durante o seed:', error);
    process.exit(1);
  }
}

// Run seed if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seed();
}

export default seed;

