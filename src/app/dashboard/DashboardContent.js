'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Calendar, 
  Clock, 
  Users, 
  Building, 
  Plus, 
  TrendingUp,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { getInitials, formatDateTime, formatTime } from '@/lib/utils';
import Link from 'next/link';

export default function DashboardContent() {
  const { user, isLoading } = useAuth();
  const [upcomingBookings, setUpcomingBookings] = useState([]);
  const [stats, setStats] = useState({
    totalBookings: 0,
    todayBookings: 0,
    activeRooms: 0,
    pendingIssues: 0,
  });

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  // Show loading state while auth is loading
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Redirect if no user (this should be handled by middleware, but as fallback)
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p>Redirecionando...</p>
        </div>
      </div>
    );
  }

  const fetchDashboardData = async () => {
    try {
      // Fetch upcoming bookings
      const bookingsResponse = await fetch('/api/bookings?limit=5&sortBy=startTime&sortOrder=asc');
      if (bookingsResponse.ok) {
        const bookingsData = await bookingsResponse.json();
        setUpcomingBookings(bookingsData.data || []);
      }

      // Fetch statistics
      const statsResponse = await fetch('/api/bookings/statistics');
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData.data || stats);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { variant: 'secondary', icon: Clock, text: 'Pendente' },
      confirmed: { variant: 'default', icon: CheckCircle, text: 'Confirmado' },
      cancelled: { variant: 'destructive', icon: AlertCircle, text: 'Cancelado' },
      completed: { variant: 'outline', icon: CheckCircle, text: 'Concluído' },
    };

    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="h-3 w-3" />
        {config.text}
      </Badge>
    );
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {getGreeting()}, {user.name}!
              </h1>
              <p className="text-gray-600 mt-1">
                Bem-vindo ao seu painel de controle do EasyAgenda
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Button asChild>
                <Link href="/bookings/new">
                  <Plus className="mr-2 h-4 w-4" />
                  Novo Agendamento
                </Link>
              </Button>
              <Avatar>
                <AvatarImage src={user.image} alt={user.name} />
                <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
              </Avatar>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total de Agendamentos
              </CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalBookings}</div>
              <p className="text-xs text-muted-foreground">
                +12% em relação ao mês passado
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Agendamentos Hoje
              </CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.todayBookings}</div>
              <p className="text-xs text-muted-foreground">
                +2 desde ontem
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Salas Ativas
              </CardTitle>
              <Building className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeRooms}</div>
              <p className="text-xs text-muted-foreground">
                100% disponibilidade
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Taxa de Ocupação
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">78%</div>
              <p className="text-xs text-muted-foreground">
                +5% esta semana
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upcoming Bookings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Próximos Agendamentos
              </CardTitle>
              <CardDescription>
                Seus agendamentos para os próximos dias
              </CardDescription>
            </CardHeader>
            <CardContent>
              {upcomingBookings.length === 0 ? (
                <div className="text-center py-8">
                  <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">Nenhum agendamento próximo</p>
                  <Button asChild className="mt-4" variant="outline">
                    <Link href="/bookings/new">
                      Criar Agendamento
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {upcomingBookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex-1">
                        <h4 className="font-medium">{booking.title}</h4>
                        <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDateTime(booking.startTime)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Building className="h-3 w-3" />
                            {booking.roomName || 'Sala não definida'}
                          </span>
                          {booking.attendees && (
                            <span className="flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              {booking.attendees} pessoas
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusBadge(booking.status)}
                      </div>
                    </div>
                  ))}
                  <div className="pt-4 border-t">
                    <Button asChild variant="outline" className="w-full">
                      <Link href="/bookings">
                        Ver Todos os Agendamentos
                      </Link>
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Ações Rápidas</CardTitle>
              <CardDescription>
                Acesso rápido às funcionalidades principais
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4">
                <Button asChild className="justify-start h-auto p-4">
                  <Link href="/bookings/new">
                    <div className="flex items-center gap-3">
                      <Plus className="h-5 w-5" />
                      <div className="text-left">
                        <div className="font-medium">Novo Agendamento</div>
                        <div className="text-sm text-muted-foreground">
                          Agendar uma nova reunião
                        </div>
                      </div>
                    </div>
                  </Link>
                </Button>

                <Button asChild variant="outline" className="justify-start h-auto p-4">
                  <Link href="/bookings">
                    <div className="flex items-center gap-3">
                      <Calendar className="h-5 w-5" />
                      <div className="text-left">
                        <div className="font-medium">Meus Agendamentos</div>
                        <div className="text-sm text-muted-foreground">
                          Ver todos os agendamentos
                        </div>
                      </div>
                    </div>
                  </Link>
                </Button>

                {user.canManageRooms && (
                  <Button asChild variant="outline" className="justify-start h-auto p-4">
                    <Link href="/rooms">
                      <div className="flex items-center gap-3">
                        <Building className="h-5 w-5" />
                        <div className="text-left">
                          <div className="font-medium">Gerenciar Salas</div>
                          <div className="text-sm text-muted-foreground">
                            Configurar salas e recursos
                          </div>
                        </div>
                      </div>
                    </Link>
                  </Button>
                )}

                {user.canViewReports && (
                  <Button asChild variant="outline" className="justify-start h-auto p-4">
                    <Link href="/reports">
                      <div className="flex items-center gap-3">
                        <TrendingUp className="h-5 w-5" />
                        <div className="text-left">
                          <div className="font-medium">Relatórios</div>
                          <div className="text-sm text-muted-foreground">
                            Análises e estatísticas
                          </div>
                        </div>
                      </div>
                    </Link>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

