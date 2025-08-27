'use client';

import { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Users, Building, Shield, Clock, CheckCircle } from 'lucide-react';

export default function HomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'authenticated') {
      router.push('/dashboard');
    }
  }, [status, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (status === 'authenticated') {
    return null; // Will redirect to dashboard
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <Calendar className="h-8 w-8 text-primary mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">EasyAgenda</h1>
            </div>
            <Button asChild>
              <Link href="/auth/signin">
                Entrar
              </Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Gerencie suas salas de reunião
            <span className="text-primary block">com facilidade</span>
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Sistema completo para agendamento e gerenciamento de salas de reunião. 
            Simplifique a reserva de espaços e otimize o uso dos recursos da sua empresa.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="text-lg px-8 py-3">
              <Link href="/auth/signin">
                Começar Agora
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="text-lg px-8 py-3">
              <Link href="#features">
                Saiba Mais
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">
              Funcionalidades Principais
            </h3>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Tudo que você precisa para gerenciar salas de reunião de forma eficiente
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <Calendar className="h-12 w-12 text-primary mx-auto mb-4" />
                <CardTitle>Agendamento Intuitivo</CardTitle>
                <CardDescription>
                  Interface simples e intuitiva para agendar salas rapidamente
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li>• Visualização em calendário</li>
                  <li>• Verificação de disponibilidade</li>
                  <li>• Agendamento recorrente</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <Users className="h-12 w-12 text-primary mx-auto mb-4" />
                <CardTitle>Gestão de Usuários</CardTitle>
                <CardDescription>
                  Controle completo de usuários e permissões
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li>• Diferentes níveis de acesso</li>
                  <li>• Autenticação segura</li>
                  <li>• Perfis personalizáveis</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <Building className="h-12 w-12 text-primary mx-auto mb-4" />
                <CardTitle>Múltiplas Localizações</CardTitle>
                <CardDescription>
                  Gerencie salas em diferentes prédios e andares
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li>• Organização por localização</li>
                  <li>• Tipos de sala configuráveis</li>
                  <li>• Equipamentos por sala</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <Shield className="h-12 w-12 text-primary mx-auto mb-4" />
                <CardTitle>Segurança Avançada</CardTitle>
                <CardDescription>
                  Proteção de dados e controle de acesso robusto
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li>• Autenticação NextAuth</li>
                  <li>• Rate limiting</li>
                  <li>• Logs de auditoria</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <Clock className="h-12 w-12 text-primary mx-auto mb-4" />
                <CardTitle>Relatórios e Analytics</CardTitle>
                <CardDescription>
                  Insights sobre o uso das salas e otimização
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li>• Estatísticas de uso</li>
                  <li>• Relatórios personalizados</li>
                  <li>• Análise de ocupação</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <CheckCircle className="h-12 w-12 text-primary mx-auto mb-4" />
                <CardTitle>Manutenção Integrada</CardTitle>
                <CardDescription>
                  Sistema de tickets e gestão de problemas
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li>• Relato de problemas</li>
                  <li>• Acompanhamento de tickets</li>
                  <li>• Bloqueios de manutenção</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="text-3xl font-bold mb-4">
            Pronto para começar?
          </h3>
          <p className="text-xl mb-8 opacity-90">
            Transforme a gestão de salas da sua empresa hoje mesmo
          </p>
          <Button asChild size="lg" variant="secondary" className="text-lg px-8 py-3">
            <Link href="/auth/signin">
              Acessar Sistema
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center mb-4">
                <Calendar className="h-6 w-6 mr-2" />
                <span className="text-lg font-semibold">EasyAgenda</span>
              </div>
              <p className="text-gray-400">
                Sistema completo para agendamento e gerenciamento de salas de reunião.
              </p>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Funcionalidades</h4>
              <ul className="space-y-2 text-gray-400">
                <li>Agendamento de Salas</li>
                <li>Gestão de Usuários</li>
                <li>Relatórios e Analytics</li>
                <li>Sistema de Manutenção</li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Tecnologias</h4>
              <ul className="space-y-2 text-gray-400">
                <li>Next.js 15</li>
                <li>Turso Database</li>
                <li>NextAuth.js</li>
                <li>Tailwind CSS</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 EasyAgenda. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

