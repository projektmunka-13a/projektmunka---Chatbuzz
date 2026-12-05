using ChatBuzz_admin_wpf.classes;
using ChatBuzz_admin_wpf.DTOs;
using MySql.Data.MySqlClient;
using Newtonsoft.Json;
using Org.BouncyCastle.Bcpg;
using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using System.Linq;
using System.Net.Http;
using System.Runtime.Remoting.Contexts;
using System.Runtime.Remoting.Messaging;
using System.Security.Cryptography.X509Certificates;
using System.Security.Policy;
using System.Text;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Controls.Primitives;
using System.Windows.Data;
using System.Windows.Documents;
using System.Windows.Input;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using System.Windows.Navigation;
using System.Windows.Shapes;
using static ChatBuzz_admin_wpf.classes.posts;

namespace ChatBuzz_admin_wpf
{
    /// <summary>
    /// Interaction logic for MainWindow.xaml
    /// </summary>
    public partial class MainWindow : Window
    {
        public MySqlConnection conn = new MySqlConnection("server= localhost; database= vizsgaremek_ab_v1; uid=root; password=''; charset = utf8");

        public List<users> fulluserslist = new List<users>();
        public List<usersTodatagrid> datagriduserslist = new List<usersTodatagrid>();

        public users usersdatagridselecteditem;

        public MainWindow()
        {
            InitializeComponent();
            _ = Loadstatus();
        }

        private async Task Loadstatus() //done
        {
            await usersreadload();
            status.Content = await fulluserslistload();
        }

        private async Task<string> fulluserslistload() //done
        {
            try
            {
                string url = "api/Users/GetAll";

                var res = await ApiClient.Http.GetAsync(url);
                string body = await res.Content.ReadAsStringAsync();

                if (!res.IsSuccessStatusCode)
                {
                    return "Hiba";
                }
                var fullus = JsonConvert.DeserializeObject<List<users>>(body);
                fulluserslist = fullus;          
                return "Sikeres";
            }
            catch (HttpRequestException)
            {
                return "Api nem elérhető";
            }
            catch (Exception ex)
            {
                return ex.Message;
            }
        }

        private  async Task usersreadload()  //done
        {
            try
            {
                string url = "api/Admin/GetUsers";

                var response = await ApiClient.Http.GetAsync(url);
                string body = await response.Content.ReadAsStringAsync();

                if (!response.IsSuccessStatusCode)
                {
                    MessageBox.Show(body, "Hiba");
                    return;
                }

                var usersList = JsonConvert.DeserializeObject<List<usersTodatagrid>>(body);
                datagriduserslist = usersList;
                usersdatagrid.ItemsSource = datagriduserslist;
            }
            catch (HttpRequestException)
            {
                MessageBox.Show("Az API nem érhető el. Fut a webszerver?");
            }
            catch (Exception ex)
            {
                MessageBox.Show("Hiba a userek betoltese soran" + ex.Message);
            }
        }

        private async void seeUserdatabuttonclick(object sender, RoutedEventArgs e) //done
        {
            //Innentol nem feltetlen kell
            if (!(usersdatagrid.SelectedItem is usersTodatagrid selected))
            {
                MessageBox.Show("Please select a user from the list to view their data.",
                    "No User Selected", MessageBoxButton.OK, MessageBoxImage.Warning);
                return;
            }
            //idaig

            if (Application.Current.Windows.OfType<SeeAllUserDataWindow>().Any())
            {
                MessageBox.Show("Már meg van nyitva az ablak");
                return;
            }

            try
            {
                var response = await ApiClient.Http.GetAsync($"api/Users/GetById/{selected.Id}");
                string body = await response.Content.ReadAsStringAsync();

                if (!response.IsSuccessStatusCode)
                {
                    MessageBox.Show(body, "Hiba");
                    return;
                }

                var fullUser = JsonConvert.DeserializeObject<UserDTO>(body);
                new SeeAllUserDataWindow(fullUser).Show();
            }
            catch (HttpRequestException)
            {
                MessageBox.Show("Az API nem érhető el. Fut a webszerver?");
            }
            catch (Exception ex)
            {
                MessageBox.Show(ex.Message, "Hiba");
            }
        }

        private void usersdatagrid_SelectionChanged(object sender, SelectionChangedEventArgs e) //done
        {
            if(usersdatagrid.SelectedItem is usersTodatagrid selectedUser)
            {
                userdatabutton.IsEnabled = true;
                banuserbutton.IsEnabled = true;
                unbanuserbutton.IsEnabled = true;
                deleteuserbutton.IsEnabled = true;
                showdatabutton.IsEnabled = true;

                var user = fulluserslist.FirstOrDefault(u => u.id == selectedUser.Id);
                usersdatagridselecteditem = user;
                if (user != null)
                {
                    if (user.isBanned)
                    {
                        unbanuserbutton.IsEnabled = true;
                        unbanuserbutton.Foreground = Brushes.Green;
                        banuserbutton.IsEnabled = false;
                        banuserbutton.Foreground = Brushes.Gray;

                    }
                    else
                    {
                        banuserbutton.IsEnabled = true;
                        banuserbutton.Foreground = Brushes.Red;
                        unbanuserbutton.IsEnabled = false;
                        unbanuserbutton.Foreground = Brushes.Gray;
                    }

                }
            }
            else //hibakezeleshez
            {
                userdatabutton.IsEnabled = false;
                banuserbutton.IsEnabled = false;
                unbanuserbutton.IsEnabled = false;
                deleteuserbutton.IsEnabled = false;
                showdatabutton.IsEnabled = false;
            }
        }

        private async void banuserbuttonclick(object sender, RoutedEventArgs e) // done
        {
            if(usersdatagrid.SelectedItem is usersTodatagrid selectedu)
            {
                MessageBoxResult result = MessageBox.Show("Are you sure you want to BAN this user?", "Confirmation", MessageBoxButton.YesNo, MessageBoxImage.Question);
                if (result == MessageBoxResult.Yes)
                {
                    try
                    {
                        var res = await ApiClient.Http.PutAsync(
                            $"api/Users/Ban/{selectedu.Id}",
                            null
                        );

                        string body = await res.Content.ReadAsStringAsync();

                        if (res.IsSuccessStatusCode)
                        {
                            MessageBox.Show(body, "Success",
                                MessageBoxButton.OK, MessageBoxImage.Information);

                            // Adatok frissítése
                            await Loadstatus();
                        }
                        else
                        {
                            MessageBox.Show("Error: " + body);
                        }
                    }
                    catch (HttpRequestException)
                    {
                        MessageBox.Show("API nem elérhető!");
                    }
                    catch (Exception ex)
                    {
                        MessageBox.Show(ex.Message);
                    }
                }
            }
         }

        private async void unbanuserbuttonclick(object sender, RoutedEventArgs e) // done
        {
            if (usersdatagrid.SelectedItem is usersTodatagrid selectedu)
            {
                MessageBoxResult result = MessageBox.Show("Are you sure you want to UNBAN this user?", "Confirmation", MessageBoxButton.YesNo, MessageBoxImage.Question);
                if (result == MessageBoxResult.Yes)
                {
                    try
                    {   
                        var res = await ApiClient.Http.PutAsync(
                            $"api/Users/Unban/{selectedu.Id}",
                            null
                        );

                        string body = await res.Content.ReadAsStringAsync();

                        if (res.IsSuccessStatusCode)
                        {
                            MessageBox.Show(body, "Success",
                                MessageBoxButton.OK, MessageBoxImage.Information);

                            // Adatok frissítése
                            await Loadstatus();
                        }
                        else
                        {
                            MessageBox.Show("Error: " + body);
                        }
                    }
                    catch (HttpRequestException)
                    {
                        MessageBox.Show("API nem elérhető!");
                    }
                    catch (Exception ex)
                    {
                        MessageBox.Show(ex.Message);
                    }
                }
            }
        }

        private async void deleteuserbuttonclick(object sender, RoutedEventArgs e)// done
        {
            if (usersdatagrid.SelectedItem is usersTodatagrid selectedu)
            {
                MessageBoxResult result = MessageBox.Show("Are you sure you want to DELETE this user?", "Confirmation", MessageBoxButton.YesNo, MessageBoxImage.Question);
                if (result == MessageBoxResult.Yes)
                {
                    try
                    {
                        var res = await ApiClient.Http.DeleteAsync(
                            $"api/Users/Delete/{selectedu.Id}"
                        );

                        string body = await res.Content.ReadAsStringAsync();

                        if (res.IsSuccessStatusCode)
                        {
                            MessageBox.Show(body, "Success",
                                MessageBoxButton.OK, MessageBoxImage.Information);

                            // Adatok frissítése
                            await Loadstatus();
                        }
                        else
                        {
                            MessageBox.Show("Error: " + body);
                        }
                    }
                    catch (HttpRequestException)
                    {
                        MessageBox.Show("API nem elérhető!");
                    }
                    catch (Exception ex)
                    {
                        MessageBox.Show(ex.Message);
                    }
                }
            }
        }



       
        private async void showusersactivitybuttonclick(object sender, RoutedEventArgs e)// done
        {
            if (usersdatagrid.SelectedItem is usersTodatagrid selectedUser)
            {
                await LoadPosts(selectedUser.Id);
                await LoadComments(selectedUser.Id);
                await LoadFriends(selectedUser.Id);
            }
        }
        // Show user activity button click event handler
        #region 


        public async Task LoadPosts(int selecteduid)// done
        {
            try
            {
                string url = $"api/Posts/GetByUser/{selecteduid}";

                var res = await ApiClient.Http.GetAsync(url);
                string body = await res.Content.ReadAsStringAsync();

                if (!res.IsSuccessStatusCode)
                {
                    return;
                }
                var posts = JsonConvert.DeserializeObject<List<GetByUserIdPosts>>(body);
                postsdatagrid.ItemsSource = posts;
                return;
            }
            catch (HttpRequestException)
            {
                MessageBox.Show("Az API nem elérhető. Fut a webszerver?");
                return;
            }
            catch (Exception)
            {
                MessageBox.Show("Ismeretlen hiba történt.");
                return;
            }
        }



        public async Task LoadComments(int selecteduid) // done
        {
            try
            {
                string url = $"api/Comments/GetByUser/{selecteduid}";

                var res = await ApiClient.Http.GetAsync(url);
                string body = await res.Content.ReadAsStringAsync();

                if (!res.IsSuccessStatusCode)
                {
                    return;
                }
                var comments = JsonConvert.DeserializeObject<List<CommentsByUserId>>(body);
                commentsdatagrid.ItemsSource = comments;
                return;
            }
            catch (HttpRequestException)
            {
                MessageBox.Show("Az API nem elérhető. Fut a webszerver?");
                return;
            }
            catch (Exception)
            {
                MessageBox.Show("Ismeretlen hiba történt.");
                return;
            }
        }
        public async Task LoadFriends(int selecteduid) // done
        {
            try
            {
                string url = $"api/Friendships/GetFriends/{selecteduid}";

                var res = await ApiClient.Http.GetAsync(url);
                string body = await res.Content.ReadAsStringAsync();

                if (!res.IsSuccessStatusCode)
                {
                    return;
                }
                var friends = JsonConvert.DeserializeObject<List<FriendsById>>(body);
                friendsdatagrid.ItemsSource = friends;
                return;
            }
            catch (HttpRequestException)
            {
                MessageBox.Show("Az API nem elérhető. Fut a webszerver?");
                return;
            }
            catch (Exception)
            {
                MessageBox.Show("Ismeretlen hiba történt.");
                return;
            }
        }
        #endregion
    }
}
